import { FILES } from '../data/specification.js';

/** Contrôle local, sans ouvrir le contenu : nom, extension et taille. */
export function checkFile(file, expectedName) {
  const name = file.name.trim().toLowerCase();
  if (!name.endsWith('.csv')) return 'Format refusé : seul le format .csv est accepté.';
  if (expectedName && name !== expectedName) return `Nom inattendu : ce fichier doit s’appeler ${expectedName}.`;
  if (file.size === 0) return 'Ce fichier est vide.';
  return null;
}

export const findExpectedFile = (file) => FILES.find((item) => item.name === file.name.trim().toLowerCase());
