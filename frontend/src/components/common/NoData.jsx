import { Link } from 'react-router';
import { FileUp } from 'lucide-react';
import EmptyState from './EmptyState.jsx';

/** Affiché tant que les 4 fichiers n'ont pas été traités. */
export default function NoData() {
  return <EmptyState icon={FileUp} title="Pas encore de données"><Link to="/fichiers">Ajoutez les 4 fichiers</Link> pour obtenir une réponse.</EmptyState>;
}
