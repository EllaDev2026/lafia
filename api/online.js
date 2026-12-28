// Version en ligne (Vercel) : les totaux calculés sur l'ordinateur, sans base et sans aucune donnée de patient.
import { readFileSync } from 'node:fs';

const results = JSON.parse(readFileSync(new URL('./results.json', import.meta.url), 'utf8'));
const LOCAL_ONLY = 'La version en ligne répond seulement à la question du projet : les données restent sur l’ordinateur. Pour les autres questions, installez LAFIA (voir GitHub).';

const isProjectQuestion = ({ diagnosis, medication, lab } = {}) => (
  diagnosis?.code === '44054006' && medication?.code === 'metformin' && medication.minAge === 18
  && lab?.code === '4548-4' && lab.operator === 'gt' && lab.value === 5.7 && lab.unit === '%' && lab.afterMedication === true
);

export default function handler(request, response) {
  const { path } = request.query;
  if (request.method === 'GET' && Object.hasOwn(results, path)) return response.status(200).json(results[path]);
  if (request.method === 'POST' && path === 'research/query' && isProjectQuestion(request.body)) return response.status(200).json(results['research/hackathon-question']);
  return response.status(503).json({ error: LOCAL_ONLY });
}
