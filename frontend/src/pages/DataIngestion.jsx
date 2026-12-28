import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import ConfirmationModal from '../components/common/ConfirmationModal.jsx';
import DropZone from '../components/ingestion/DropZone.jsx';
import FileUploadCard from '../components/ingestion/FileUploadCard.jsx';
import RunPanel from '../components/ingestion/RunPanel.jsx';
import { FILES } from '../data/specification.js';
import { useIngestion } from '../hooks/useIngestion.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function DataIngestion() {
  const { entries, unmatched, selectOne, selectMany, removeOne, reset } = useIngestion();
  const [confirmReset, setConfirmReset] = useState(false);
  const notify = useToast();
  const isEmpty = Object.values(entries).every((entry) => entry.status === 'empty') && !unmatched.length;

  return (
    <>
      <Header title="Ajouter les fichiers" subtitle="Donnez à LAFIA les 4 fichiers à lire." actions={!isEmpty && (
        <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(true)}><RotateCcw size={18} />Tout effacer</button>
      )} />
      <div className="panel">
        <DropZone onFiles={selectMany} />
        {unmatched.length > 0 && (
          <div className="unmatched" role="alert">
            <strong>Fichiers refusés</strong>
            <ul>{unmatched.map((file, index) => <li key={index}>{file.name} : {file.problem}</li>)}</ul>
          </div>
        )}
        <div className="upload-grid">
          {FILES.map((spec) => <FileUploadCard key={spec.id} spec={spec} entry={entries[spec.id]} onSelect={(file) => selectOne(spec.id, file)} onRemove={() => removeOne(spec.id)} />)}
        </div>
        <RunPanel />
      </div>
      {confirmReset && <ConfirmationModal title="Tout effacer ?" confirmLabel="Tout effacer" onConfirm={() => { reset(); notify('Sélection effacée.'); }} onClose={() => setConfirmReset(false)}>Les fichiers seront retirés de cette page, mais resteront sur votre ordinateur.</ConfirmationModal>}
    </>
  );
}
