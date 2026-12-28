// Démonstration : npm run bad-inputs. Montre comment le moteur répond à de mauvaises données.
import path from 'node:path';
import { printReport } from '../src/cli.js';
import { createCohortCounter, HACKATHON_QUERY } from '../src/cohorts.js';
import { openDatabase } from '../src/database.js';
import { runPipeline } from '../src/pipeline.js';
import { RULES } from '../src/rules.js';

const db = await openDatabase('lafia_demo'); // base séparée : vos vraies données ne bougent pas
printReport(await runPipeline({ db, folder: path.join(import.meta.dirname, 'bad-inputs') }));

const [rejections] = await db.query('SELECT file, line, rule, detail FROM rejections');
console.log('\nLIGNES REJETÉES');
for (const { file, line, rule } of rejections) console.log(`  ${file}.csv ligne ${line} : ${RULES[rule].text}`);

const counter = createCohortCounter(db);
const REASONS = { small: 'refusé, moins de 10 patients', similar: 'refusé, trop proche d’une réponse déjà donnée' };
const ask = async (title, query) => {
  const { count, reason } = await counter.count(query);
  console.log(`  ${title} : ${count === null ? REASONS[reason] : `${count} patients`}`);
};
console.log('\nQUESTIONS');
await ask('Question du hackathon', HACKATHON_QUERY);
await ask('Isoler une personne (HbA1c égale à 5,7 %)', { lab: { code: '4548-4', operator: 'eq', value: 5.7, unit: '%' } });
await ask('Comparer deux réponses (même question sans la condition d’âge)', { ...HACKATHON_QUERY, medication: { code: 'metformin' } });
await db.end();
