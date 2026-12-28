import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Menu } from 'lucide-react';
import logo from '../../assets/logo.png';
import BrandName from './BrandName.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  const [expanded, setExpanded] = useState(() => window.innerWidth >= 1280); // libellés visibles d'emblée sur grand écran
  const [mobileOpen, setMobileOpen] = useState(false); // petits écrans : menu ouvert
  const { pathname } = useLocation();
  const main = useRef(null);
  const menuButton = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    main.current.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      menuButton.current.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div className={`shell ${expanded ? 'is-expanded' : ''}`}>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <div className="mobile-bar">
        <button ref={menuButton} type="button" className="icon-btn" aria-label="Ouvrir le menu" aria-expanded={mobileOpen} aria-controls="sidebar" onClick={() => setMobileOpen(true)}>
          <Menu size={20} />
        </button>
        <img src={logo} alt="" width="34" height="34" />
        <BrandName />
      </div>
      {mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} />}
      <Sidebar expanded={expanded} onToggle={() => setExpanded(!expanded)} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main id="contenu" className="main" ref={main} tabIndex={-1}><Outlet /></main>
    </div>
  );
}
