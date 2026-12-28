import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { parse } from 'csv-parse';
import { createCleaner, REQUIRED_COLUMNS } from './clean.js';
import { getSecret, MIN_COHORT_SIZE } from './config.js';
import { createPseudonymizer } from './privacy.js';
import { RULES } from './rules.js';
import { INDEXES, TABLES } from './schema.js';

export const FILES = Object.keys(REQUIRED_COLUMNS); // patients en premier : les autres en dépendent
const BATCH = 4000;
const next = (table) => `${table}_next`;

/** Lit un CSV ligne par ligne, sans le charger entièrement en mémoire. */
async function* readCsv(filePath, file) {
  const parser = createReadStream(filePath).pipe(parse({ bom: true, info: true, relax_column_count: true, relax_quotes: true, skip_empty_lines: true }));
  let header = null;
  for await (const { record, info } of parser) {
    if (!header) {
      header = record.map((name) => name.trim());
      const absent = REQUIRED_COLUMNS[file].filter((column) => !header.includes(column));
      if (absent.length) throw new Error(`${file}.csv : colonnes absentes (${absent.join(', ')}).`);
      continue;
    }
    const complete = record.length === header.length;
    yield { line: info.lines, raw: record.join('\u0001'), row: complete ? Object.fromEntries(header.map((name, i) => [name, record[i].trim()])) : null };
  }
  if (!header) throw new Error(`${file}.csv est vide.`);
}

/** Ne propose que les codes portés par au moins 10 patients : un code rare désignerait quelqu'un. */
const CATALOG_QUERIES = [
  `SELECT 'diagnosis', code, MIN(label), NULL FROM conditions_next GROUP BY code HAVING COUNT(DISTINCT patient_id) >= ?`,
  `SELECT 'medication', ingredient, ingredient, NULL FROM drug_ingredients_next JOIN medications_next USING (drug) GROUP BY ingredient HAVING COUNT(DISTINCT patient_id) >= ?`,
  `SELECT 'lab', code, MIN(label), MIN(unit) FROM observations_next WHERE value_num IS NOT NULL GROUP BY code HAVING COUNT(DISTINCT patient_id) >= ?`,
];

/**
 * Lit, nettoie, anonymise et range un dossier de 4 fichiers.
 * Les anciennes données ne sont remplacées qu'à la toute fin, si tout a réussi.
 */
export async function runPipeline(options) {
  const lock = await options.db.getConnection();
  try {
    const [[{ free }]] = await lock.query("SELECT GET_LOCK(CONCAT(DATABASE(), '.pipeline'), 0) AS free");
    if (!free) throw new Error('Un traitement est déjà en cours. Attendez qu’il se termine.');
    return await load(options);
  } finally {
    await lock.query("SELECT RELEASE_LOCK(CONCAT(DATABASE(), '.pipeline'))");
    lock.release();
  }
}

async function load({ db, folder, secret = getSecret(), reportFolder, onProgress = () => {} }) {
  const absent = FILES.filter((file) => !existsSync(path.join(folder, `${file}.csv`)));
  if (absent.length) throw new Error(`Fichiers absents du dossier : ${absent.map((file) => `${file}.csv`).join(', ')}.`);

  for (const [table, columns] of Object.entries(TABLES)) {
    await db.query(`DROP TABLE IF EXISTS ${next(table)}`);
    await db.query(`CREATE TABLE ${next(table)} (${columns})`);
  }

  const insert = (table, rows) => rows.length && db.query(`INSERT INTO ${next(table)} VALUES ?`, [rows]);
  const clean = createCleaner({ pseudonymizer: createPseudonymizer(secret) });
  const counts = new Map();
  const ingredients = new Map();
  const files = {};
  const rejected = [];
  const count = (file, rule) => counts.set(`${file}|${rule}`, (counts.get(`${file}|${rule}`) ?? 0) + 1);

  for (const file of FILES) {
    const total = { read: 0, kept: 0 };
    let batch = [];
    // Une écriture à la fois, pendant la lecture de la suite. Une erreur est gardée puis relancée.
    let pending = Promise.resolve();
    let failure = null;
    const flush = async () => { await pending; if (failure) throw failure; };
    onProgress({ file, rows: 0 });
    for await (const { line, raw, row } of readCsv(path.join(folder, `${file}.csv`), file)) {
      total.read += 1;
      const result = row ? clean(file, row, raw) : { reject: 'unreadable', detail: 'nombre de colonnes' };
      if (result.reject) {
        count(file, result.reject);
        rejected.push([file, line, result.reject, result.detail]);
        continue;
      }
      total.kept += 1;
      result.notes.forEach((rule) => count(file, rule));
      if (result.ingredients) ingredients.set(result.row[1], result.ingredients);
      batch.push(result.row);
      if (batch.length === BATCH) {
        await flush();
        pending = Promise.resolve(insert(file, batch)).catch((error) => { failure = error; });
        batch = [];
        onProgress({ file, rows: total.read });
      }
    }
    await flush();
    await insert(file, batch);
    files[file] = total;
  }

  onProgress({ file: null, rows: 0 });
  for (let start = 0; start < rejected.length; start += BATCH) await insert('rejections', rejected.slice(start, start + BATCH));
  await insert('drug_ingredients', [...ingredients].flatMap(([drug, names]) => names.map((name) => [name, drug])));
  await insert('run_info', [[randomUUID(), new Date()]]);
  await insert('file_counts', FILES.map((file) => [file, files[file].read, files[file].kept]));
  await insert('rule_counts', [...counts].map(([key, total]) => [...key.split('|'), total]));
  await Promise.all(INDEXES.map(([table, columns]) => db.query(`ALTER TABLE ${next(table)} ADD INDEX search ${columns}`)));
  await Promise.all(CATALOG_QUERIES.map((sql) => db.query(`INSERT INTO catalog_next ${sql}`, [MIN_COHORT_SIZE])));

  // Remplacement en une seule fois.
  for (const table of Object.keys(TABLES)) await db.query(`CREATE TABLE IF NOT EXISTS ${table} (${TABLES[table]})`);
  const names = Object.keys(TABLES);
  await db.query(`DROP TABLE IF EXISTS ${names.map((table) => `${table}_old`).join(', ')}`);
  await db.query(`RENAME TABLE ${names.map((table) => `${table} TO ${table}_old, ${next(table)} TO ${table}`).join(', ')}`);
  await db.query(`DROP TABLE ${names.map((table) => `${table}_old`).join(', ')}`);

  if (reportFolder) {
    mkdirSync(reportFolder, { recursive: true });
    const lines = rejected.map(([file, line, rule, detail]) => `${file}.csv,${line},${rule},"${RULES[rule].text}","${detail}"`);
    writeFileSync(path.join(reportFolder, 'lignes-rejetees.csv'), `\ufefffichier,ligne,regle,raison,colonne\n${lines.join('\n')}\n`);
  }
  return { files, counts: [...counts].map(([key, total]) => { const [file, rule] = key.split('|'); return { file, rule, total }; }) };
}
