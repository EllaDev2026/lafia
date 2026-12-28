import { CODE_CATALOG, OPERATORS } from '../data/specification.js';

export const ANY = '';
// Les trois façons de chercher demandées par le cahier des charges.
export const SECTIONS = [
  { id: 'diagnosis', title: 'Quelle maladie ?' },
  { id: 'medication', title: 'Quel médicament ?' },
  { id: 'lab', title: 'Quel examen ?' },
];

export const EMPTY_QUERY = {
  diagnosis: { code: ANY },
  medication: { code: ANY, adult: false },
  lab: { code: ANY, operator: 'gt', value: '', unit: '', afterMedication: false },
};
export const EXAMPLE_QUERY = {
  diagnosis: { code: '44054006' },
  medication: { code: 'metformin', adult: true },
  lab: { code: '4548-4', operator: 'gt', value: '5,7', unit: '%', afterMedication: true },
};

/** Codes du cahier des charges (en français), puis ceux trouvés dans les données. */
export function mergeCatalog(found) {
  return Object.fromEntries(SECTIONS.map(({ id }) => {
    const known = CODE_CATALOG[id];
    const others = (found?.[id] ?? []).filter((item) => !known.some(({ code }) => code === item.code));
    return [id, [...known, ...others]];
  }));
}

const parseValue = (text) => (/^\d+([.,]\d+)?$/.test(text.trim()) ? Number(text.trim().replace(',', '.')) : null);
export const isEmpty = (query) => SECTIONS.every(({ id }) => query[id].code === ANY);
export const getValueError = (query) => (query.lab.code !== ANY && parseValue(query.lab.value) === null ? 'Écrivez un nombre, par exemple 5,7.' : null);

export function describeQuery({ diagnosis, medication, lab }, catalog) {
  const find = (id, code) => catalog[id].find((item) => item.code === code);
  const parts = [];
  if (diagnosis.code !== ANY) { const item = find('diagnosis', diagnosis.code); parts.push(item.phrase ?? `ont « ${item.label} »`); }
  if (medication.code !== ANY) {
    const item = find('medication', medication.code);
    parts.push(`${item.phrase ?? `prennent « ${item.label} »`}${medication.adult ? ' depuis l’âge de 18 ans ou plus' : ''}`);
  }
  if (lab.code !== ANY) {
    const operator = OPERATORS.find((item) => item.value === lab.operator).label;
    parts.push(`ont un examen « ${find('lab', lab.code).label} » ${operator} ${lab.value.trim() || '…'} ${lab.unit}${medication.code !== ANY && lab.afterMedication ? ', après le début du médicament' : ''}`);
  }
  if (!parts.length) return 'Choisissez au moins une réponse à gauche.';
  const last = parts.pop();
  return `Combien de patients ${parts.length ? `${parts.join(', ')} et ` : ''}${last} ?`;
}

/** Objet envoyé tel quel au serveur. Tous les critères doivent être remplis. */
export function buildPayload({ diagnosis, medication, lab }) {
  return {
    ...(diagnosis.code !== ANY && { diagnosis: { code: diagnosis.code } }),
    ...(medication.code !== ANY && { medication: { code: medication.code, ...(medication.adult && { minAge: 18 }) } }),
    ...(lab.code !== ANY && { lab: { code: lab.code, operator: lab.operator, value: parseValue(lab.value), unit: lab.unit, afterMedication: medication.code !== ANY && lab.afterMedication } }),
  };
}
