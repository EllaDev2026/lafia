import { CircleX } from 'lucide-react';

export default function ErrorState({ title = 'Chargement impossible', message, onRetry }) {
  return (
    <div className="state-block" role="alert">
      <span className="state-icon is-danger"><CircleX size={26} strokeWidth={1.6} aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Réessayer</button>}
    </div>
  );
}
