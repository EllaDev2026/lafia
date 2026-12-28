import path from 'node:path';
import { createApp } from './app.js';
import { PORT, ROOT } from './config.js';
import { openDatabase } from './database.js';

try {
  const db = await openDatabase();
  const app = createApp({
    db,
    uploadFolder: path.join(ROOT, 'uploads'),
    reportFolder: path.join(ROOT, 'output'),
    webFolder: path.resolve(ROOT, '../frontend/dist'),
  });
  const server = app.listen(PORT, '127.0.0.1', (error) => {
    if (error) { console.error(`Erreur : le port ${PORT} est déjà utilisé.`); process.exit(1); }
    console.log(`LAFIA est prêt : http://localhost:${PORT}`);
  });
  server.requestTimeout = 0; // l'envoi d'un gros fichier peut être long
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
