import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Play } from 'lucide-react';
import { FILES } from '../../data/specification.js';
import { useIngestion } from '../../hooks/useIngestion.jsx';
import { usePlatform } from '../../hooks/usePlatform.jsx';
import { startPipeline, uploadFile } from '../../services/platformService.js';
import { formatNumber } from '../../utils/format.js';
import StatusBadge from '../common/StatusBadge.jsx';

const label = (id) => FILES.find((file) => file.id === id)?.label;

/** Envoie les fichiers au serveur, lance le traitement et montre où il en est. */
export default function RunPanel() {
  const { entries, readyCount } = useIngestion();
  const { loaded, job, files, refresh } = usePlatform();
  const [sending, setSending] = useState(null);
  const [error, setError] = useState(null);
  const isReady = readyCount === FILES.length;

  const run = async () => {
    setError(null);
    try {
      for (const { id } of FILES) { setSending(id); await uploadFile(id, entries[id].file); }
      await startPipeline();
      await refresh();
    } catch (problem) { setError(problem.message); }
    setSending(null);
  };

  if (sending || job.state === 'running') {
    const total = FILES.find((file) => file.id === job.file)?.expectedRows;
    return (
      <section className="card run-panel" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <div>
          <h2>{sending ? `Envoi : ${label(sending)}` : job.file ? `Lecture et nettoyage : ${label(job.file)}` : 'Dernières vérifications'}</h2>
          <p className="muted">{!sending && job.rows > 0 ? `${formatNumber(job.rows)} lignes lues${total >= job.rows ? ` sur environ ${formatNumber(total)}` : ''}.` : 'Un instant…'} Cela prend environ une minute.</p>
        </div>
      </section>
    );
  }

  const problem = error ?? (job.state === 'error' ? job.message : null);
  return (
    <section className="card run-panel" aria-live="polite">
      <div>
        {problem && <p className="field-error" role="alert">{problem}</p>}
        {loaded && !problem
          ? <><StatusBadge tone="success">Données prêtes</StatusBadge><p>{formatNumber(files.reduce((sum, file) => sum + file.kept, 0))} lignes propres sont rangées, sans identité.</p></>
          : <p>{isReady ? 'Vos 4 fichiers sont prêts.' : `${readyCount} sur ${FILES.length} fichiers prêts. Ajoutez les 4 pour continuer.`}</p>}
      </div>
      {isReady && <button type="button" className="btn btn-primary" onClick={run}><Play size={18} />{loaded ? 'Relancer le nettoyage' : 'Lancer le nettoyage'}</button>}
      {loaded && !isReady && <Link className="btn btn-primary" to="/resultat">Voir le résultat<ArrowRight size={18} /></Link>}
    </section>
  );
}
