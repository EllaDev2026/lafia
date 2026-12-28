import { hash } from 'node:crypto';
import { eighteenthBirthday, parseDay, shiftDay } from './dates.js';
import { genericIngredients } from './drugs.js';
import { isKnownLab, normalizeLab } from './labs.js';

export const REQUIRED_COLUMNS = {
  patients: ['Id', 'BIRTHDATE'],
  conditions: ['START', 'PATIENT', 'CODE'],
  medications: ['START', 'PATIENT', 'DESCRIPTION'],
  observations: ['DATE', 'PATIENT', 'CODE', 'VALUE', 'UNITS'],
};
const MAX_TEXT = 200; // au-delà : image encodée ou tracé d'électrocardiogramme, pas un résultat
const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

/**
 * Nettoie et anonymise les lignes une par une.
 * clean(file, row, raw) renvoie { reject: règle, detail } ou { row, notes: [règles] }.
 */
export function createCleaner({ pseudonymizer, today = new Date().toISOString().slice(0, 10) }) {
  const patients = new Map(); // vrai numéro → { birth, death } : en mémoire seulement, jamais enregistré
  let seen = new Set();
  let currentFile = null;

  const reject = (rule, detail = '') => ({ reject: rule, detail });

  /** Contrôles communs aux trois fichiers d'événements. */
  function checkEvent(row, dateColumn) {
    const patient = patients.get(row.PATIENT);
    if (!patient) return reject('unknown_patient', 'PATIENT');
    const day = parseDay(row[dateColumn]);
    if (!day) return reject('date_invalid', dateColumn);
    if (day > today) return reject('date_future', dateColumn);
    if (day < patient.birth) return reject('before_birth', dateColumn);
    const notes = [];
    if (row[dateColumn].length > 10) notes.push('date_format');
    if (patient.death && day > patient.death) notes.push('after_death');
    return { day, notes, ...pseudonymizer.patient(row.PATIENT) };
  }

  function endDay(row, start, notes) {
    if (!row.STOP) return null;
    const stop = parseDay(row.STOP);
    if (stop && stop >= start) return stop;
    notes.push('end_erased');
    return null;
  }

  const cleaners = {
    patients(row) {
      if (patients.has(row.Id)) return reject('patient_repeated', 'Id');
      const birth = parseDay(row.BIRTHDATE);
      if (!birth) return reject('date_invalid', 'BIRTHDATE');
      if (birth > today) return reject('date_future', 'BIRTHDATE');
      const notes = [];
      let death = row.DEATHDATE ? parseDay(row.DEATHDATE) : null;
      if (row.DEATHDATE && (!death || death < birth)) { death = null; notes.push('end_erased'); }
      patients.set(row.Id, { birth, death });
      const { id, shift } = pseudonymizer.patient(row.Id);
      const fullName = [row.FIRST, row.LAST].filter(Boolean).join(' ');
      return {
        notes,
        row: [
          id, pseudonymizer.id('NOM', fullName), pseudonymizer.id('ADR', row.ADDRESS), pseudonymizer.id('SSN', row.SSN),
          pseudonymizer.id('PER', row.DRIVERS), pseudonymizer.id('PAS', row.PASSPORT),
          shiftDay(birth, shift), shiftDay(eighteenthBirthday(birth), shift), shiftDay(death, shift), row.GENDER || null,
        ],
      };
    },

    conditions(row) {
      const event = checkEvent(row, 'START');
      if (event.reject) return event;
      const { id, shift, day, notes } = event;
      return { notes, row: [id, row.CODE, row.DESCRIPTION || row.CODE, shiftDay(day, shift), shiftDay(endDay(row, day, notes), shift)] };
    },

    medications(row) {
      const event = checkEvent(row, 'START');
      if (event.reject) return event;
      const { id, shift, day, notes } = event;
      const ingredients = genericIngredients(row.DESCRIPTION);
      if (!ingredients.length) return reject('unreadable', 'DESCRIPTION');
      const drug = ingredients.join(' / ');
      if (drug !== row.DESCRIPTION.toLowerCase()) notes.push('drug_name');
      return { notes, ingredients, row: [id, drug, row.DESCRIPTION, row.CODE || null, shiftDay(day, shift), shiftDay(endDay(row, day, notes), shift)] };
    },

    observations(row) {
      const event = checkEvent(row, 'DATE');
      if (event.reject) return event;
      const { id, shift, day, notes } = event;
      const label = row.DESCRIPTION || row.CODE;
      const isNumber = NUMBER.test(row.VALUE);
      const mustBeNumber = row.TYPE ? row.TYPE === 'numeric' : isKnownLab(row.CODE);
      if (!isNumber && mustBeNumber) return reject('unreadable', 'VALUE');
      if (!isNumber || row.TYPE === 'text') {
        if (row.VALUE.length > MAX_TEXT) { notes.push('signal_removed'); row.VALUE = null; }
        return { notes, row: [id, row.CODE, label, shiftDay(day, shift), null, row.VALUE, null] };
      }
      const lab = normalizeLab(row.CODE, Number(row.VALUE), row.UNITS);
      if (lab.problem) return reject(lab.problem === 'unit' ? 'unit_unknown' : 'value_impossible', 'VALUE, UNITS');
      if (lab.changed) notes.push('unit_corrected');
      return { notes, row: [id, row.CODE, label, shiftDay(day, shift), lab.value, null, lab.unit] };
    },
  };

  return function clean(file, row, raw) {
    if (file !== currentFile) { currentFile = file; seen = new Set(); }
    const print = hash('md5', raw, 'base64');
    if (seen.has(print)) return reject('duplicate');
    seen.add(print);
    const empty = REQUIRED_COLUMNS[file].filter((column) => column !== 'UNITS' && !row[column]);
    if (empty.length) return reject('missing', empty.join(', '));
    return cleaners[file](row);
  };
}
