import { CircleAlert, CircleCheck, CircleX, Clock, Info } from 'lucide-react';

const ICONS = { success: CircleCheck, warning: CircleAlert, danger: CircleX, info: Info, neutral: Clock };

export default function StatusBadge({ tone = 'neutral', children }) {
  const Icon = ICONS[tone];
  return <span className={`badge badge-${tone}`}><Icon size={14} aria-hidden="true" />{children}</span>;
}
