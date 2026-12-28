import { Link } from 'react-router';
import { SearchX } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function NotFound() {
  return (
    <>
      <Header title="Page introuvable" />
      <div className="panel"><EmptyState icon={SearchX} title="Cette page n’existe pas" action={<Link className="btn btn-primary" to="/">Revenir au tableau de bord</Link>}>L’adresse saisie ne correspond à aucune page.</EmptyState></div>
    </>
  );
}
