import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { HACKATHON_QUERY } from '../src/cohorts.js';
import { openDatabase } from '../src/database.js';
import { FILES, runPipeline } from '../src/pipeline.js';
import { TABLES } from '../src/schema.js';

const SAMPLES = path.join(import.meta.dirname, 'bad-inputs');
let db; let server; let url; let temp;

before(async () => {
  db = await openDatabase('lafia_test');
  await db.query(`DROP TABLE IF EXISTS ${Object.keys(TABLES).join(', ')}`);
  temp = await mkdtemp(path.join(os.tmpdir(), 'lafia-'));
  const app = createApp({ db, uploadFolder: path.join(temp, 'uploads') });
  server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  url = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server.close(); await db.query('DROP DATABASE lafia_test'); await db.end(); await rm(temp, { recursive: true }); });

const get = async (route) => { const r = await fetch(url + route); return { code: r.status, body: await r.json() }; };
const post = async (route, body) => { const r = await fetch(url + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { code: r.status, body: await r.json() }; };

test('sans données, le serveur le dit clairement', async () => {
  assert.equal((await get('/status')).body.loaded, false);
  assert.equal((await get('/research/hackathon-question')).code, 409);
});

test('envoi des 4 fichiers, traitement, puis effacement des originaux', async () => {
  for (const file of FILES) {
    const r = await fetch(`${url}/files/${file}`, { method: 'PUT', body: readFileSync(path.join(SAMPLES, `${file}.csv`)) });
    assert.equal(r.status, 204);
  }
  assert.equal((await fetch(`${url}/files/secret`, { method: 'PUT', body: 'x' })).status, 404);
  assert.equal((await fetch(`${url}/pipeline`, { method: 'POST' })).status, 415);
  assert.equal((await post('/pipeline', {})).code, 202);
  let status;
  do { await new Promise((r) => { setTimeout(r, 50); }); status = (await get('/status')).body; } while (status.job.state === 'running');
  assert.equal(status.job.state, 'idle', status.job.message);
  assert.deepEqual(status.files.find((f) => f.file === 'patients'), { file: 'patients', read: 19, kept: 18 });
  await assert.rejects(cp(path.join(temp, 'uploads'), path.join(temp, 'x'), { recursive: true }));
});

test('chaque mauvaise ligne est rejetée avec sa raison', async () => {
  const [rows] = await db.query('SELECT rule, COUNT(*) AS n FROM rejections GROUP BY rule');
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.rule, r.n])), {
    duplicate: 1, patient_repeated: 1, missing: 1, unreadable: 2, date_invalid: 1, date_future: 1, before_birth: 1, unit_unknown: 1, value_impossible: 1, unknown_patient: 1,
  });
  const [[line]] = await db.query("SELECT line FROM rejections WHERE rule = 'patient_repeated'");
  assert.equal(line.line, 20);
  const { body } = await get('/cleaning');
  assert.equal(body.rules.find((r) => r.id === 'end_erased').total, 1);
  assert.equal(body.rules.find((r) => r.id === 'unit_corrected').total, 1);
});

test('question du hackathon : 14 patients, cas limites compris', async () => {
  // T01 à T12, T16 (18 ans le jour même) et T18 (diagnostic tardif).
  assert.deepEqual((await get('/research/hackathon-question')).body, { count: 14, suppressed: false });
});

test('petits groupes et réponses trop proches : refusés', async () => {
  const one = await post('/research/query', { lab: { code: '4548-4', operator: 'eq', value: 5.7, unit: '%' } });
  assert.deepEqual(one.body, { count: null, suppressed: true, reason: 'small' });
  const none = await post('/research/query', { diagnosis: { code: '0' } });
  assert.deepEqual(none.body, one.body); // zéro patient ne se distingue pas d'un seul
  const near = await post('/research/query', { ...HACKATHON_QUERY, medication: { code: 'metformin' } });
  assert.deepEqual(near.body, { count: null, suppressed: true, reason: 'similar' });
  assert.equal((await post('/research/query', { patient_id: 'T01' })).code, 400);
});

test('aucune identité dans la base', async () => {
  const [header, ...lines] = readFileSync(path.join(SAMPLES, 'patients.csv'), 'utf8').trim().split('\n').map((l) => l.split(','));
  const secrets = lines.flatMap((l) => ['Id', 'SSN', 'DRIVERS', 'FIRST', 'LAST', 'ADDRESS'].map((c) => l[header.indexOf(c)])).filter(Boolean);
  for (const table of Object.keys(TABLES)) {
    const [rows] = await db.query(`SELECT * FROM ${table}`);
    const values = new Set(rows.flatMap((row) => Object.values(row).map(String)));
    for (const secret of secrets) assert.ok(!values.has(secret), `${table} contient ${secret}`);
  }
});

test('le décalage des dates garde les écarts entre les événements', async () => {
  const [[row]] = await db.query(`SELECT COUNT(*) AS n FROM medications m JOIN observations o USING (patient_id)
    WHERE DATEDIFF(o.obs_date, m.start_date) = DATEDIFF('2016-04-11', '2015-03-10')`);
  assert.ok(row.n >= 12);
});

test('un dossier incorrect ne détruit pas les données en place', async () => {
  const folder = path.join(temp, 'bad');
  await cp(SAMPLES, folder, { recursive: true });
  await writeFile(path.join(folder, 'observations.csv'), 'A,B\n1,2\n');
  await assert.rejects(runPipeline({ db, folder, secret: 'x' }), /colonnes absentes/);
  await assert.rejects(runPipeline({ db, folder: temp, secret: 'x' }), /Fichiers absents/);
  assert.equal((await get('/research/hackathon-question')).body.count, 14);
});

test('un autre site web ne peut pas interroger le serveur', async () => {
  const http = await import('node:http');
  const code = await new Promise((resolve) => { http.get(`${url}/status`, { headers: { Host: 'site-pirate.com' } }, (r) => { r.resume(); resolve(r.statusCode); }); });
  assert.equal(code, 403);
});
