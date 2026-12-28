import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="state-block">
      <span className="state-icon"><Icon size={26} strokeWidth={1.6} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}
