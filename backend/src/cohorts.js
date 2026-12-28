import { MIN_COHORT_SIZE } from './config.js';
import { normalizeLab } from './labs.js';

const OPERATORS = { gt: '>', gte: '>=', lt: '<', lte: '<=', eq: '=' };

/** La question du hackathon, écrite comme n'importe quelle autre question. */
export const HACKATHON_QUERY = {
  diagnosis: { code: '44054006' },
  medication: { code: 'metformin', minAge: 18 },
  lab: { code: '4548-4', operator: 'gt', value: 5.7, unit: '%', afterMedication: true },
};

export class QueryError extends Error {}
const isText = (value) => typeof value === 'string' && value.trim() !== '' && value.length <= 190;

/** Vérifie la question reçue et ne garde que les champs connus. */
export function parseQuery(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new QueryError('Question illisible.');
  const { diagnosis, medication, lab, ...rest } = input;
  if (Object.keys(rest).length) throw new QueryError('Seuls une maladie, un médicament et un examen peuvent être demandés.');
  if (!diagnosis && !medication && !lab) throw new QueryError('Choisissez au moins un critère.');
  const query = {};
  if (diagnosis) {
    if (!isText(diagnosis.code)) throw new QueryError('Code de maladie invalide.');
    query.diagnosis = { code: diagnosis.code.trim() };
  }
  if (medication) {
    if (!isText(medication.code)) throw new QueryError('Nom de médicament invalide.');
    const minAge = medication.minAge ?? null;
    if (minAge !== null && !(Number.isInteger(minAge) && minAge >= 0 && minAge <= 120)) throw new QueryError('Âge invalide.');
    query.medication = { code: medication.code.trim().toLowerCase(), minAge };
  }
  if (lab) {
    if (!isText(lab.code) || !Object.hasOwn(OPERATORS, lab.operator) || !Number.isFinite(lab.value) || typeof lab.unit !== 'string') throw new QueryError('Examen invalide.');
    if (lab.afterMedication && !medication) throw new QueryError('Choisissez un médicament pour comparer les dates.');
    const normal = normalizeLab(lab.code.trim(), lab.value, lab.unit.trim());
    if (normal.problem === 'unit') throw new QueryError('Cette unité ne correspond pas à cet examen.');
    if (normal.problem) throw new QueryError('Cette valeur est impossible pour cet examen.');
    query.lab = { code: lab.code.trim(), operator: lab.operator, value: normal.value, unit: normal.unit, afterMedication: Boolean(lab.afterMedication) };
  }
  return query;
}

/** Numéros (faux) des patients qui correspondent. Reste dans le serveur, n'est jamais renvoyé. */
async function findPatients(db, { diagnosis, medication, lab }) {
  const params = [];
  let sql = 'SELECT p.patient_id AS id FROM patients p';
  if (medication) {
    sql += ` JOIN (SELECT patient_id, MIN(start_date) AS first_date FROM medications JOIN drug_ingredients USING (drug)
      WHERE ingredient = ? GROUP BY patient_id) m ON m.patient_id = p.patient_id`;
    params.push(medication.code);
  }
  sql += ' WHERE 1 = 1';
  if (diagnosis) {
    sql += ' AND EXISTS (SELECT 1 FROM conditions c WHERE c.patient_id = p.patient_id AND c.code = ?)';
    params.push(diagnosis.code);
  }
  if (medication?.minAge != null) {
    // Le jour des 18 ans est décalé comme les autres dates : la comparaison reste exacte.
    sql += ' AND m.first_date >= DATE_ADD(p.adult_on, INTERVAL ? YEAR)';
    params.push(medication.minAge - 18);
  }
  if (lab) {
    sql += ` AND EXISTS (SELECT 1 FROM observations o WHERE o.patient_id = p.patient_id AND o.code = ? AND o.unit = ?
      AND o.value_num ${OPERATORS[lab.operator]} ?${lab.afterMedication ? ' AND o.obs_date > m.first_date' : ''})`;
    params.push(lab.code, lab.unit, lab.value);
  }
  const [rows] = await db.query(sql, params);
  return new Set(rows.map((row) => row.id));
}

/** Nombre de patients présents dans un seul des deux groupes. */
function difference(a, b) {
  let common = 0;
  for (const id of a) if (b.has(id)) common += 1;
  return a.size + b.size - 2 * common;
}

/**
 * Compte des patients en protégeant les petits groupes :
 * 1. moins de 10 patients : refus ;
 * 2. réponse trop proche d'une réponse déjà donnée (1 à 9 patients d'écart) : refus,
 *    car une simple soustraction révélerait un petit groupe.
 */
export function createCohortCounter(db) {
  let released = []; // groupes déjà révélés pour les données actuelles
  let runId = null;
  let queue = Promise.resolve(); // une question à la fois, sinon deux questions proches passeraient ensemble

  async function loadReleased() {
    const [rows] = await db.query('SELECT query FROM released_queries ORDER BY id');
    released = [];
    for (const { query } of rows) released.push(await findPatients(db, typeof query === 'string' ? JSON.parse(query) : query));
  }

  async function answer(query) {
    const [[run]] = await db.query('SELECT id FROM run_info');
    if (run.id !== runId) { await loadReleased(); runId = run.id; } // nouvelles données : on repart de zéro
    const group = await findPatients(db, query);
    if (group.size < MIN_COHORT_SIZE) return { count: null, suppressed: true, reason: 'small' };
    const gaps = released.map((other) => difference(group, other));
    if (gaps.some((gap) => gap > 0 && gap < MIN_COHORT_SIZE)) return { count: null, suppressed: true, reason: 'similar' };
    if (!gaps.includes(0)) {
      await db.query('INSERT INTO released_queries (query) VALUES (?)', [JSON.stringify(query)]);
      released.push(group);
    }
    return { count: group.size, suppressed: false };
  }

  return {
    count(input) {
      const query = parseQuery(input);
      const result = queue.then(() => answer(query));
      queue = result.catch(() => {});
      return result;
    },
  };
}
