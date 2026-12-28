import Modal from './Modal.jsx';

export default function ConfirmationModal({ title, confirmLabel, onConfirm, onClose, children }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={<>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
        <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </>}
    >
      <p>{children}</p>
    </Modal>
  );
}
