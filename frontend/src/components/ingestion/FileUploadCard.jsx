import { useRef } from 'react';
import { FolderOpen, Trash2 } from 'lucide-react';
import { FILE_ICONS } from '../../data/fileIcons.js';
import { formatSize } from '../../utils/format.js';
import StatusBadge from '../common/StatusBadge.jsx';

const STATUS = {
  empty: { tone: 'neutral', label: 'À ajouter' },
  selected: { tone: 'success', label: 'Prêt' },
  invalid: { tone: 'danger', label: 'À remplacer' },
};

export default function FileUploadCard({ spec, entry, onSelect, onRemove }) {
  const input = useRef(null);
  const Icon = FILE_ICONS[spec.id];
  const status = STATUS[entry.status];
  const problemId = `problem-${spec.id}`;

  return (
    <article className={`card upload-card is-${entry.status}`}>
      <span className="stat-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
      <div><h3>{spec.label}</h3><p className="muted small">{spec.name}{entry.file && !entry.problem && `, ${formatSize(entry.file.size)}`}</p></div>
      <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      {entry.problem && <p id={problemId} className="field-error"><span>{entry.file.name} : {entry.problem}</span></p>}
      <div className="upload-actions">
        <input ref={input} type="file" accept=".csv" hidden onChange={(event) => { const [file] = event.target.files; if (file) onSelect(file); event.target.value = ''; }} />
        <button type="button" className="btn btn-secondary" aria-describedby={entry.problem ? problemId : undefined} onClick={() => input.current.click()}>
          <FolderOpen size={18} />{entry.file ? 'Changer' : 'Choisir'}<span className="sr-only"> {spec.name}</span>
        </button>
        {entry.file && <button type="button" className="icon-btn" aria-label={`Retirer ${spec.name}`} title="Retirer" onClick={onRemove}><Trash2 size={18} /></button>}
      </div>
    </article>
  );
}
