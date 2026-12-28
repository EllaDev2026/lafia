// Seul point de contact avec le serveur. Il ne renvoie que des totaux, jamais un dossier de patient.
import { apiRequest } from './apiClient.js';

/** { loaded, job: { state: 'idle'|'running'|'error', file, rows, message }, files: [{ file, read, kept }] } */
export const getStatus = () => apiRequest('/status');

/** { rules: [{ id, group, action, text, total }] } */
export const getCleaningReport = () => apiRequest('/cleaning');

/** { diagnosis, medication, lab } : codes portés par au moins 10 patients */
export const getCatalog = () => apiRequest('/catalog');

/** { count, suppressed, reason: 'small'|'similar' } */
export const getHackathonAnswer = () => apiRequest('/research/hackathon-question');
export const runResearchQuery = (query) => apiRequest('/research/query', { method: 'POST', json: query });

export const uploadFile = (id, file) => apiRequest(`/files/${id}`, { method: 'PUT', body: file });
export const startPipeline = () => apiRequest('/pipeline', { method: 'POST', json: {} });
