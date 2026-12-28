import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

/** Clé des faux numéros : la même à chaque lancement, pour que les numéros restent stables. */
export function getSecret() {
  if (process.env.LAFIA_SECRET) return process.env.LAFIA_SECRET;
  const file = path.join(ROOT, '.secret');
  if (!existsSync(file)) writeFileSync(file, randomBytes(32).toString('hex'), { mode: 0o600 });
  return readFileSync(file, 'utf8').trim();
}

export const MIN_COHORT_SIZE = 10;
export const PORT = Number(process.env.PORT || 3001);
export const DB_NAME = process.env.DB_NAME || 'lafia';
