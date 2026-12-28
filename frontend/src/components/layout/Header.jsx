import { Link } from 'react-router';
import { ChevronRight, LogOut, UserRound } from 'lucide-react';
import { usePlatform } from '../../hooks/usePlatform.jsx';
import { useSession } from '../../hooks/useSession.jsx';
import Popover from './Popover.jsx';

export default function Header({ title, subtitle, actions }) {
  const { logout } = useSession();
  const { online, loaded, job } = usePlatform();
  const state = online === null ? { id: 'wait', label: 'Connexion…' }
    : !online ? { id: 'off', label: 'Serveur arrêté' }
      : job.state === 'running' ? { id: 'wait', label: 'Nettoyage en cours' }
        : loaded ? { id: 'on', label: 'Données prêtes' } : { id: 'wait', label: 'Aucune donnée' };
  return (
    <header className="header">
      <div className="header-title">
        <nav aria-label="Fil d’Ariane">
          <ol className="breadcrumb">
            <li><Link to="/">Accueil</Link></li>
            <li aria-current="page"><ChevronRight size={14} aria-hidden="true" />{title}</li>
          </ol>
        </nav>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="header-tools">
        {actions}
        <span className={`state-pill is-${state.id}`}><span className="state-dot" />{state.label}</span>
        <Popover className="icon-btn solid" label="Profil" trigger={<UserRound size={18} />}>
          <h2>Chercheur (démo)</h2>
          <p className="muted small">Version de démonstration : l’identité n’est pas vérifiée.</p>
          <button type="button" className="btn btn-secondary logout" onClick={logout}><LogOut size={18} />Se déconnecter</button>
        </Popover>
      </div>
    </header>
  );
}
