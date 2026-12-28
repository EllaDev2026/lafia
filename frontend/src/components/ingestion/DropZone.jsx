import { useRef, useState } from 'react';
import { CloudUpload } from 'lucide-react';

export default function DropZone({ onFiles }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);

  return (
    <div
      className={`dropzone ${over ? 'is-over' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false); }}
      onDrop={(event) => { event.preventDefault(); setOver(false); if (event.dataTransfer.files.length) onFiles([...event.dataTransfer.files]); }}
    >
      <CloudUpload size={44} strokeWidth={1.3} aria-hidden="true" />
      <div><h2>Glissez vos 4 fichiers ici</h2><p className="muted">LAFIA les reconnaît grâce à leur nom.</p></div>
      <input ref={input} type="file" accept=".csv" multiple hidden onChange={(event) => { if (event.target.files.length) onFiles([...event.target.files]); event.target.value = ''; }} />
      <button type="button" className="btn btn-primary" onClick={() => input.current.click()}>Choisir les fichiers</button>
    </div>
  );
}
