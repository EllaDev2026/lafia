import assert from 'node:assert/strict';
import test from 'node:test';
import { createCleaner } from '../src/clean.js';
import { eighteenthBirthday, parseDay, shiftDay } from '../src/dates.js';
import { genericIngredients } from '../src/drugs.js';
import { normalizeLab } from '../src/labs.js';
import { createPseudonymizer } from '../src/privacy.js';
import { parseQuery, QueryError } from '../src/cohorts.js';

test('dates : jour gardé tel qu’il est écrit, dates impossibles refusées', () => {
  assert.equal(parseDay('2016-04-11T23:59:59Z'), '2016-04-11');
  assert.equal(parseDay('2016-04-11'), '2016-04-11');
  for (const bad of ['2020-02-30', '2021-13-01', '11/04/2016', '2016-4-1', 'hier', '']) assert.equal(parseDay(bad), null, bad);
  assert.equal(shiftDay('2020-02-28', 2), '2020-03-01');
  assert.equal(shiftDay(null, 2), null);
  assert.equal(eighteenthBirthday('2000-02-29'), '2018-03-01');
});

test('médicaments : un seul nom générique', () => {
  const cases = {
    '24 HR Metformin hydrochloride 500 MG Extended Release Oral Tablet': ['metformin'],
    'PACLitaxel 100 MG Injection': ['paclitaxel'],
    'Acetaminophen 325 MG / oxyCODONE Hydrochloride 5 MG Oral Tablet': ['acetaminophen', 'oxycodone'],
    'Acetaminophen/Hydrocodone': ['acetaminophen', 'hydrocodone'],
    'insulin human  isophane 70 UNT/ML / Regular Insulin  Human 30 UNT/ML Injectable Suspension [Humulin]': ['insulin human'],
    'Vitamin B 12 5 MG/ML Injectable Solution': ['vitamin b 12'],
    'Yaz 28 Day Pack': ['drospirenone', 'ethinyl estradiol'],
    'ferrous sulfate 325 MG Oral Tablet': ['ferrous sulfate'],
  };
  for (const [name, expected] of Object.entries(cases)) assert.deepEqual(genericIngredients(name), expected);
});

test('examens : une seule unité', () => {
  assert.deepEqual(normalizeLab('4548-4', 6.2, '%'), { value: 6.2, unit: '%', changed: false });
  assert.equal(normalizeLab('4548-4', 48, 'mmol/mol').value, 6.543);
  assert.equal(normalizeLab('4548-4', 55, 'kg').problem, 'unit');
  assert.equal(normalizeLab('4548-4', 6.2, '').problem, 'unit');
  assert.equal(normalizeLab('4548-4', 62, '%').problem, 'range');
  assert.deepEqual(normalizeLab('10834-0', 2.9, 'g/L'), { value: 2.9, unit: 'g/dL', changed: true });
  assert.equal(normalizeLab('6768-6', 80, '[iU]/L').unit, 'U/L');
});

test('faux numéros : stables, différents selon la clé, dates décalées de 1 à 365 jours', () => {
  const a = createPseudonymizer('cle-a');
  assert.equal(a.patient('X').id, createPseudonymizer('cle-a').patient('X').id);
  assert.notEqual(a.patient('X').id, createPseudonymizer('cle-b').patient('X').id);
  assert.equal(a.id('SSN', ''), null);
  for (let i = 0; i < 2000; i += 1) {
    const { shift } = a.patient(String(i));
    assert.ok(shift !== 0 && Math.abs(shift) <= 365);
  }
});

test('un tracé du cœur est retiré, la ligne est gardée', () => {
  const clean = createCleaner({ pseudonymizer: createPseudonymizer('x') });
  clean('patients', { Id: 'P', BIRTHDATE: '1980-01-01' }, 'P');
  const { row, notes } = clean('observations', { DATE: '2010-01-01', PATIENT: 'P', CODE: '29303009', DESCRIPTION: 'ECG', VALUE: 'A'.repeat(500), UNITS: '', TYPE: 'text' }, 'O');
  assert.equal(row[5], null);
  assert.deepEqual(notes, ['signal_removed']);
});

test('questions : tout ce qui n’est pas prévu est refusé', () => {
  const lab = { code: '4548-4', operator: 'gt', value: 5.7, unit: '%' };
  for (const bad of [null, [], {}, { patient_id: 'x' }, { lab: { ...lab, operator: '> 0 OR 1=1' } }, { lab: { ...lab, operator: 'constructor' } },
    { lab: { ...lab, value: '5.7' } }, { lab: { ...lab, unit: 'kg' } }, { lab: { ...lab, afterMedication: true } }, { diagnosis: { code: {} } }, { medication: { code: 'metformin', minAge: 1.5 } }]) {
    assert.throws(() => parseQuery(bad), QueryError, JSON.stringify(bad));
  }
  assert.equal(parseQuery({ lab: { ...lab, value: 48, unit: 'mmol/mol' } }).lab.value, 6.543);
});
