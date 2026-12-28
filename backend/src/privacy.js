import { createHmac } from 'node:crypto';

/**
 * Faux numéros stables : même entrée + même clé = même numéro.
 * Sans la clé, on ne peut ni les recalculer ni revenir au vrai numéro.
 */
export function createPseudonymizer(secret) {
  const digest = (kind, value) => createHmac('sha256', secret).update(`${kind}:${value}`).digest();
  const patients = new Map();

  return {
    id: (kind, value) => (value ? `${kind}-${digest(kind, value).toString('hex', 0, 8)}` : null),
    /** Faux numéro du patient et décalage de toutes ses dates : de 1 à 365 jours, avant ou après. */
    patient(realId) {
      let entry = patients.get(realId);
      if (!entry) {
        const number = digest('SHIFT', realId).readUInt32BE(0) % 730;
        entry = { id: this.id('PAT', realId), shift: number < 365 ? number - 365 : number - 364 };
        patients.set(realId, entry);
      }
      return entry;
    },
  };
}
