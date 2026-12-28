import path from 'node:path';
import { parseArgs } from 'node:util';
import { createCohortCounter, HACKATHON_QUERY } from './cohorts.js';
import { ROOT } from './config.js';
import { openDatabase } from './database.js';
import { runPipeline } from './pipeline.js';
import { RULES } from './rules.js';

const number = new Intl.NumberFormat('fr-FR');
const ACTIONS = { rejected: 'rejetées', corrected: 'corrigées', flagged: 'gardées, signalées', reformatted: 'mises au même format' };

export function printReport({ files, counts }) {
  console.log('\nFICHIERS');
  for (const [file, { read, kept }] of Object.entries(files)) console.log(`  ${file.padEnd(13)} ${number.format(read).padStart(10)} lues  ${number.format(kept).padStart(10)} gardées  ${number.format(read - kept).padStart(6)} rejetées`);
  console.log('\nRÈGLES APPLIQUÉES');
  for (const { file, rule, total } of counts) console.log(`  ${file.padEnd(13)} ${number.format(total).padStart(10)} ${ACTIONS[RULES[rule].action]} : ${RULES[rule].text}`);
}

if (process.argv[1] === import.meta.filename) {
  const { values } = parseArgs({ options: { data: { type: 'string' } } });
  if (!values.data) {
    console.error('Indiquez le dossier des 4 fichiers :\n  npm run pipeline -- --data /chemin/du/dossier');
    process.exit(1);
  }
  let db;
  try {
    db = await openDatabase();
    const started = Date.now();
    const report = await runPipeline({ db, folder: path.resolve(process.env.INIT_CWD ?? '.', values.data), reportFolder: path.join(ROOT, 'output'), onProgress: ({ file, rows }) => { if (!rows) console.log(file ? `Lecture de ${file}.csv…` : 'Rangement…'); } });
    printReport(report);
    const { count } = await createCohortCounter(db).count(HACKATHON_QUERY);
    console.log(`\nQUESTION DU HACKATHON\n  ${count === null ? 'Réponse refusée : moins de 10 patients.' : `${count} patients`}`);
    console.log(`\nTerminé en ${Math.round((Date.now() - started) / 1000)} s. Lignes rejetées : output/lignes-rejetees.csv`);
  } catch (error) {
    console.error(`\nErreur : ${error.message}`);
    process.exitCode = 1;
  } finally {
    await db?.end();
  }
}
