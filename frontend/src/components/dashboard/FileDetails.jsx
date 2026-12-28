import { formatNumber } from '../../utils/format.js';
import Modal from '../common/Modal.jsx';

/** Décrit un fichier. Aucun dossier de patient n'est affiché, comme l'impose le sujet. */
export default function FileDetails({ file, rows, onClose }) {
  return (
    <Modal title={file.label} onClose={onClose}>
      <div className="file-details">
        <p>{file.purpose}</p>
        <dl className="detail-list">
          <div><dt>Contenu</dt><dd>{file.content}</dd></div>
          <div><dt>Nombre de lignes</dt><dd>{formatNumber(rows)}</dd></div>
          <div><dt>Nom du fichier</dt><dd>{file.name}</dd></div>
          <div><dt>Lien</dt><dd>{file.link}</dd></div>
        </dl>
        <p className="muted small">Les dossiers des patients ne sont jamais affichés, pour protéger leur identité.</p>
      </div>
    </Modal>
  );
}
