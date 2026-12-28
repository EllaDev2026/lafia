import { useEffect } from 'react';
import { CircleAlert, CircleCheck, CircleX, Info, X } from 'lucide-react';

const ICONS = { info: Info, success: CircleCheck, warning: CircleAlert, danger: CircleX };

export default function NotificationToast({ id, message, tone, onDismiss }) {
  const Icon = ICONS[tone];
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), 6000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <div className={`toast toast-${tone}`}>
      <Icon size={20} aria-hidden="true" />
      <p>{message}</p>
      <button type="button" aria-label="Fermer la notification" onClick={() => onDismiss(id)}><X size={16} /></button>
    </div>
  );
}
