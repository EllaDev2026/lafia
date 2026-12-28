import { NavLink } from 'react-router';
import { BookOpen, Menu, X } from 'lucide-react';
import logo from '../../assets/logo.png';
import { APP_TAGLINE } from '../../data/brand.js';
import StethoscopePodium from '../common/StethoscopePodium.jsx';
import BrandName from './BrandName.jsx';
import { NAV_ITEMS } from './navigation.js';
import { version } from '../../../package.json';

/** Découpe blanche derrière l'icône active, comme sur la maquette de référence. */
function Notch() {
  return (
    <svg className="rail-notch" viewBox="0 0 54 100" aria-hidden="true">
      <path d="M0 0C0 16 10 24 28 24a26 26 0 0 1 0 52C10 76 0 84 0 100Z" />
    </svg>
  );
}

function RailLink({ to, label, icon: Icon }) {
  return (
    <li>
      <NavLink to={to} end={to === '/'} className="rail-item" data-tip={label}>
        <Notch />
        <span className="rail-icon"><Icon size={20} strokeWidth={1.8} /></span>
        <span className="rail-label">{label}</span>
      </NavLink>
    </li>
  );
}

export default function Sidebar({ expanded, onToggle, mobileOpen, onClose }) {
  return (
    <aside id="sidebar" className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
      <div className="brand">
        <span className="brand-logo"><img src={logo} alt="" width="40" height="40" /></span>
        <span className="brand-name"><BrandName /><small>{APP_TAGLINE}</small></span>
      </div>
      <nav className="rail" aria-label="Navigation principale">
        <button type="button" className="rail-item rail-toggle" data-tip={expanded ? 'Réduire' : 'Afficher les noms'} aria-expanded={expanded} aria-label={expanded ? 'Réduire le menu' : 'Afficher les noms du menu'} onClick={onToggle}>
          <span className="rail-icon"><Menu size={20} /></span>
          <span className="rail-label">Réduire</span>
        </button>
        <button type="button" className="rail-item rail-close" onClick={onClose}>
          <span className="rail-icon"><X size={20} /></span>
          <span className="rail-label">Fermer le menu</span>
        </button>
        <ul className="rail-main">{NAV_ITEMS.map((item) => <RailLink key={item.to} {...item} />)}</ul>
        <StethoscopePodium className="rail-decor" />
        <ul className="rail-foot">
          <RailLink to="/documentation" label="Aide" icon={BookOpen} />
          <li className="rail-version">v{version}</li>
        </ul>
      </nav>
    </aside>
  );
}
