import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { pipeline as pipe } from 'node:stream/promises';
import express from 'express';
import { createCohortCounter, HACKATHON_QUERY, QueryError } from './cohorts.js';
import { FILES, runPipeline } from './pipeline.js';
import { RULES } from './rules.js';

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const MAX_FILE_BYTES = 2 * 1024 ** 3;

/** L'application web. Elle ne renvoie que des totaux : jamais une ligne ni un numéro de patient. */
export function createApp({ db, uploadFolder, reportFolder, webFolder }) {
  const app = express();
  const counter = createCohortCounter(db);
  let job = { state: 'idle' }; // idle | running | error

  const isLoaded = async () => (await db.query("SHOW TABLES LIKE 'run_info'"))[0].length > 0;
  const requireData = async (request, response, next) => {
    if (await isLoaded()) return next();
    return response.status(409).json({ error: 'Aucune donnée. Ajoutez d’abord les 4 fichiers.' });
  };

  app.disable('x-powered-by');
  app.use('/api', (request, response, next) => {
    response.set('Cache-Control', 'no-store');
    if (!LOCAL_HOST.test(request.headers.host ?? '')) return response.status(403).json({ error: 'Accès local uniquement.' });
    return next();
  });

  app.get('/api/status', async (request, response) => {
    if (!await isLoaded()) return response.json({ loaded: false, job, files: [] });
    const [files] = await db.query('SELECT file, rows_read AS `read`, rows_kept AS kept FROM file_counts');
    return response.json({ loaded: true, job, files });
  });

  app.get('/api/cleaning', requireData, async (request, response) => {
    const [rows] = await db.query('SELECT rule, SUM(total) AS total FROM rule_counts GROUP BY rule');
    const totals = Object.fromEntries(rows.map((row) => [row.rule, Number(row.total)]));
    response.json({ rules: Object.entries(RULES).map(([id, rule]) => ({ id, ...rule, total: totals[id] ?? 0 })) });
  });

  app.get('/api/catalog', requireData, async (request, response) => {
    const [rows] = await db.query('SELECT kind, code, label, unit FROM catalog ORDER BY label');
    response.json(Object.groupBy(rows, (row) => row.kind));
  });

  app.get('/api/research/hackathon-question', requireData, async (request, response) => {
    response.json(await counter.count(HACKATHON_QUERY));
  });

  app.post('/api/research/query', requireData, express.json({ limit: '10kb' }), async (request, response) => {
    response.json(await counter.count(request.body));
  });

  app.put('/api/files/:file', async (request, response) => {
    const { file } = request.params;
    if (!FILES.includes(file)) return response.status(404).json({ error: 'Fichier non attendu.' });
    if (job.state === 'running') return response.status(409).json({ error: 'Un traitement est déjà en cours.' });
    if (Number(request.headers['content-length'] ?? 0) > MAX_FILE_BYTES) return response.status(413).json({ error: 'Fichier trop volumineux.' });
    await mkdir(uploadFolder, { recursive: true });
    const target = path.join(uploadFolder, `${file}.csv`);
    try {
      await pipe(request, createWriteStream(`${target}.part`, { mode: 0o600 }));
      await rename(`${target}.part`, target);
    } catch {
      await rm(`${target}.part`, { force: true });
      return response.status(400).json({ error: 'L’envoi a été interrompu.' });
    }
    return response.status(204).end();
  });

  app.post('/api/pipeline', express.json(), (request, response) => {
    // Le type JSON obligatoire empêche un autre site web de lancer le traitement.
    if (!request.is('application/json')) return response.status(415).json({ error: 'Format attendu : JSON.' });
    if (job.state === 'running') return response.status(409).json({ error: 'Un traitement est déjà en cours.' });
    job = { state: 'running', file: 'patients', rows: 0 };
    runPipeline({ db, folder: uploadFolder, reportFolder, onProgress: (progress) => { job = { state: 'running', ...progress }; } })
      .then(async () => { await counter.count(HACKATHON_QUERY); job = { state: 'idle' }; })
      .catch((error) => { console.error('Traitement :', error.message); job = { state: 'error', message: error.sqlState ? 'La base de données a refusé les fichiers.' : error.message }; })
      .finally(() => rm(uploadFolder, { recursive: true, force: true })); // les vrais noms ne restent pas sur le disque
    return response.status(202).json({ job });
  });

  app.use('/api', (request, response) => response.status(404).json({ error: 'Adresse inconnue.' }));

  if (webFolder && existsSync(webFolder)) {
    app.use(express.static(webFolder));
    app.use((request, response) => response.sendFile(path.join(webFolder, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars -- Express reconnaît ce cas à ses 4 paramètres
  app.use((error, request, response, next) => {
    if (error instanceof QueryError) return response.status(400).json({ error: error.message });
    if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'Question illisible.' });
    console.error('Serveur :', error.message);
    return response.status(500).json({ error: 'Le serveur a rencontré un problème.' });
  });
  return app;
}
