import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, FileUp, FlaskConical, Search } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import StatCard from '../components/common/StatCard.jsx';
import FileDetails from '../components/dashboard/FileDetails.jsx';
import { FILE_ICONS } from '../data/fileIcons.js';
import { FILES, RESEARCH_QUESTION_FR } from '../data/specification.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePlatform } from '../hooks/usePlatform.jsx';
import { getHackathonAnswer } from '../services/platformService.js';
import { formatNumber } from '../utils/format.js';

export default function Dashboard() {
  const [openFile, setOpenFile] = useState(null);
  const { loaded, files } = usePlatform();
  const { result } = useAsync(getHackathonAnswer);
  const rows = (id) => files.find((file) => file.file === id)?.kept ?? FILES.find((file) => file.id === id).expectedRows;

  return (
    <>
      <Header title="Tableau de bord" />
      <div className="dash">
        <section className="dash-side">
          <div><h2>Les 4 fichiers</h2><p className="muted small">Cliquez pour savoir ce qu’ils contiennent.</p></div>
          <div className="stat-grid">
            {FILES.map((file) => <StatCard key={file.id} icon={FILE_ICONS[file.id]} label={file.label} value={formatNumber(rows(file.id))} hint="lignes" onClick={() => setOpenFile(file)} />)}
          </div>
        </section>

        <div className="panel">
          <section className="section">
            <h2>Que voulez-vous faire ?</h2>
            <div className="action-grid">
              <Link to="/fichiers" className="action-tile is-files">
                <FileUp size={34} strokeWidth={1.4} aria-hidden="true" />
                <div><h3>Ajouter les fichiers</h3><p>{loaded ? 'Données prêtes' : 'Commencez ici'}</p></div>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link to="/recherche" className="action-tile is-search">
                <Search size={34} strokeWidth={1.4} aria-hidden="true" />
                <div><h3>Poser une question</h3><p>Compter des patients</p></div>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="section">
            <h2>La question du projet</h2>
            <Link to="/resultat" className="result-tile">
              <span className="result-icon">{result?.count ? <strong>{formatNumber(result.count)}</strong> : <FlaskConical size={34} strokeWidth={1.5} aria-hidden="true" />}</span>
              <div><p>{RESEARCH_QUESTION_FR}</p><span className="small">{result?.count ? `Réponse : ${formatNumber(result.count)} patients` : result ? 'Réponse refusée : groupe trop petit' : 'La réponse s’affichera après l’ajout des fichiers'}</span></div>
            </Link>
          </section>
        </div>
      </div>
      {openFile && <FileDetails file={openFile} rows={rows(openFile.id)} onClose={() => setOpenFile(null)} />}
    </>
  );
}
