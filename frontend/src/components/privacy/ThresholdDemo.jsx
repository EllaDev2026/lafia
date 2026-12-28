import { useState } from 'react';
import { MIN_COHORT_SIZE } from '../../data/specification.js';
import StatusBadge from '../common/StatusBadge.jsx';

/** Illustration de la règle : le nombre est choisi par l'utilisateur, ce n'est pas un résultat. */
export default function ThresholdDemo() {
  const [size, setSize] = useState(7);
  const allowed = size >= MIN_COHORT_SIZE;
  return (
    <section className="card threshold">
      <h2>Moins de {MIN_COHORT_SIZE} patients : pas de réponse</h2>
      <p className="muted">Déplacez le curseur pour essayer.</p>
      <label htmlFor="size">Nombre de patients trouvés : <strong className="num">{size}</strong></label>
      <input id="size" type="range" min="0" max="20" value={size} onChange={(event) => setSize(Number(event.target.value))} />
      <div className={`threshold-answer ${allowed ? 'is-ok' : 'is-refused'}`} aria-live="polite">
        <StatusBadge tone={allowed ? 'success' : 'danger'}>{allowed ? 'Réponse affichée' : 'Réponse refusée'}</StatusBadge>
        <p>{allowed ? 'Le groupe est assez grand.' : 'Le groupe est trop petit : on pourrait deviner qui c’est.'}</p>
      </div>
    </section>
  );
}
