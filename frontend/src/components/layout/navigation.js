import { FileUp, FlaskConical, LayoutDashboard, ListChecks, ShieldCheck, Search } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/fichiers', label: 'Ajouter les fichiers', icon: FileUp },
  { to: '/qualite', label: 'Nettoyage', icon: ListChecks },
  { to: '/confidentialite', label: 'Confidentialité', icon: ShieldCheck },
  { to: '/recherche', label: 'Poser une question', icon: Search },
  { to: '/resultat', label: 'Résultat final', icon: FlaskConical },
];
