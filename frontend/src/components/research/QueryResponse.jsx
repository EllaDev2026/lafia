import { MessageCircleQuestion, ShieldBan } from 'lucide-react';
import { MIN_COHORT_SIZE } from '../../data/specification.js';
import { formatNumber } from '../../utils/format.js';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import LoadingState from '../common/LoadingState.jsx';
import NoData from '../common/NoData.jsx';

const REFUSALS = {
  small: `Moins de ${MIN_COHORT_SIZE} patients trouvés. Le nombre reste caché pour les protéger.`,
  similar: 'Cette question ressemble trop à une question déjà posée. En comparant les deux réponses, on pourrait deviner qui sont quelques patients.',
};

export const toResponse = ({ count, suppressed, reason }) => (suppressed ? { status: 'refused', reason } : { status: 'ready', count });
export const toError = (error) => (error.status === 409 ? { status: 'nodata' } : { status: 'error', message: error.message });

/** response : { status: 'idle'|'loading'|'nodata'|'refused'|'error'|'ready', count, reason, message } */
export default function QueryResponse({ response, onRetry }) {
  switch (response.status) {
    case 'loading': return <LoadingState label="Recherche en cours…" />;
    case 'nodata': return <NoData />;
    case 'refused': return <EmptyState icon={ShieldBan} title="Réponse refusée">{REFUSALS[response.reason]}</EmptyState>;
    case 'error': return <ErrorState title="La recherche a échoué" message={response.message} onRetry={onRetry} />;
    case 'ready': return <div className="state-block"><strong className="answer-value">{formatNumber(response.count)}</strong><p>patients</p></div>;
    default: return <EmptyState icon={MessageCircleQuestion} title="Posez votre question">La réponse s’affichera ici.</EmptyState>;
  }
}
