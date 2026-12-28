import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/** S'appuie sur <dialog> : le navigateur gère le focus et la touche Échap. */
export default function Modal({ title, wide = false, onClose, children, footer }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    return () => { node.close(); opener?.focus?.(); };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`modal ${wide ? 'is-wide' : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
    >
      <div className="modal-inner">
        <div className="card-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </dialog>
  );
}
