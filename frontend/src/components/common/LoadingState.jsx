export default function LoadingState({ label = 'Chargement…' }) {
  return <div className="state-block" role="status"><span className="spinner" aria-hidden="true" /><p className="muted">{label}</p></div>;
}
