/**
 * Garde la date écrite dans le fichier (AAAA-MM-JJ), sans l'heure ni changement de fuseau.
 * Renvoie null si la date n'existe pas dans le calendrier.
 */
export function parseDay(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(text);
  if (!match) return null;
  const day = `${match[1]}-${match[2]}-${match[3]}`;
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day ? day : null;
}

export function shiftDay(day, days) {
  return day && new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Jour du 18e anniversaire. Une personne née un 29 février est majeure le 1er mars. */
export function eighteenthBirthday(birthDay) {
  const [year, month, day] = birthDay.split('-').map(Number);
  return new Date(Date.UTC(year + 18, month - 1, day)).toISOString().slice(0, 10);
}
