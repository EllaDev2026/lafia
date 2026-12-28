import { readFileSync } from 'node:fs';

// Unité de référence de chaque examen (code LOINC).
const REFERENCE = JSON.parse(readFileSync(new URL('./reference/lab-units.json', import.meta.url), 'utf8'));

// Deux écritures de la même unité.
const SAME_UNIT = { '[iu]/l': 'u/l' };

// Conversions vers l'unité de référence.
const CONVERSIONS = {
  '4548-4': { 'mmol/mol': (v) => v * 0.09148 + 2.152 }, // HbA1c, formule IFCC → NGSP
  '2339-0': { 'mmol/l': (v) => v * 18.016 }, // glucose
  '29463-7': { g: (v) => v / 1000, '[lb_av]': (v) => v * 0.45359237, lb: (v) => v * 0.45359237 }, // poids
  '8302-2': { m: (v) => v * 100, '[in_i]': (v) => v * 2.54, in: (v) => v * 2.54 }, // taille
  '8310-5': { '[degf]': (v) => (v - 32) / 1.8 }, // température
  // Des globulines sont notées « g/L » avec des valeurs de 2 à 3,5, qui n'ont de sens qu'en g/dL.
  '10834-0': { 'g/l': (v) => (v < 10 ? v : v / 10) },
  // Même code LOINC, défini pour 1,73 m² : seule l'écriture de l'unité change.
  '33914-3': { 'ml/min': (v) => v },
};

// Bornes larges : au-delà, la mesure est impossible pour un être humain.
const LIMITS = { '4548-4': [2, 25], '8302-2': [20, 260], '29463-7': [0.2, 600], '8310-5': [25, 45] };

export const isKnownLab = (code) => code in REFERENCE;

/** Renvoie { value, unit, changed } ou { problem: 'unit' | 'range' }. */
export function normalizeLab(code, value, rawUnit) {
  const unit = rawUnit === 'null' ? '' : rawUnit;
  if (!isKnownLab(code)) return { value, unit, changed: unit !== rawUnit };

  const target = REFERENCE[code];
  const key = SAME_UNIT[unit.toLowerCase()] ?? unit.toLowerCase();
  let result = value;
  if (key !== target.toLowerCase()) {
    const convert = CONVERSIONS[code]?.[key];
    if (!convert) return { problem: 'unit' };
    result = Math.round(convert(value) * 10_000) / 10_000;
  }
  const [min, max] = LIMITS[code] ?? [-Infinity, Infinity];
  if (result < min || result > max) return { problem: 'range' };
  return { value: result, unit: target, changed: unit !== target };
}
