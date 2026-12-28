import { CalendarX2, CopyX, Pill, Ruler, SquareDashed, UserRoundX } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import NoData from '../components/common/NoData.jsx';
import { CLEANING_RULES } from '../data/cleaningRules.js';
import { useAsync } from '../hooks/useAsync.js';
import { getCleaningReport } from '../services/platformService.js';
import { formatNumber } from '../utils/format.js';

const ICONS = { duplicate: CopyX, missing: SquareDashed, date: CalendarX2, unit: Ruler, drug: Pill, unknown: UserRoundX };
const ACTIONS = [['rejected', 'retirées'], ['corrected', 'corrigées'], ['flagged', 'gardées, à surveiller']];

function Totals({ rules }) {
  const totals = ACTIONS.map(([action, label]) => [label, rules.filter((rule) => rule.action === action).reduce((sum, rule) => sum + rule.total, 0)]).filter(([, total]) => total);
  if (!totals.length) return <p className="rule-total is-clean">Aucune erreur trouvée</p>;
  return <p className="rule-total">{totals.map(([label, total]) => <span key={label}><strong>{formatNumber(total)}</strong> lignes {label}</span>)}</p>;
}

export default function DataQuality() {
  const { status, result, error, reload } = useAsync(getCleaningReport);
  const noData = status === 'error' && error.status === 409;

  return (
    <>
      <Header title="Nettoyage" subtitle="Les erreurs que LAFIA cherche dans les fichiers, et ce qu’elle en fait." />
      <div className="panel">
        {status === 'loading' && <LoadingState />}
        {noData && <NoData />}
        {status === 'error' && !noData && <ErrorState message={error.message} onRetry={reload} />}
        {status === 'ready' && (
          <ul className="rule-grid">
            {CLEANING_RULES.map((rule) => {
              const Icon = ICONS[rule.id];
              return (
                <li key={rule.id} className="card rule">
                  <span className="stat-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h2>{rule.title}</h2>
                  <p className="muted">Exemple : {rule.example}</p>
                  <p>{rule.action}</p>
                  <Totals rules={result.rules.filter((item) => item.group === rule.id)} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
