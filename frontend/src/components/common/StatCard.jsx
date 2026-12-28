/** Indicateur chiffré. Avec `onClick`, la carte devient un filtre activable. */
export default function StatCard({ icon: Icon, label, value, hint, active, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  const props = onClick ? { type: 'button', onClick, 'aria-pressed': active } : {};
  return (
    <Tag className={`stat-card ${active ? 'is-active' : ''}`} {...props}>
      <span className="stat-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </Tag>
  );
}
