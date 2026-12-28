import { Check } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import DateTimeline from '../components/research/DateTimeline.jsx';
import QueryResponse, { toError, toResponse } from '../components/research/QueryResponse.jsx';
import { QUESTION_CRITERIA, RESEARCH_QUESTION, RESEARCH_QUESTION_FR } from '../data/specification.js';
import { useAsync } from '../hooks/useAsync.js';
import { getHackathonAnswer } from '../services/platformService.js';

export default function ResearchResults() {
  const { status, result, error, reload } = useAsync(getHackathonAnswer);
  const response = status === 'ready' ? toResponse(result) : status === 'error' ? toError(error) : { status };

  return (
    <>
      <Header title="Résultat final" subtitle="La question posée par le hackathon." />
      <div className="panel">
        <div className="question">
          <blockquote>
            {RESEARCH_QUESTION_FR}
            <footer lang="en">{RESEARCH_QUESTION}</footer>
          </blockquote>
          <div className="answer" aria-live="polite"><QueryResponse response={response} onRetry={reload} /></div>
        </div>
        <div className="split">
          <section className="card">
            <h2>Un patient est compté si…</h2>
            <ul className="criteria">
              {QUESTION_CRITERIA.map((item) => <li key={item.id}><Check size={20} aria-hidden="true" /><div><h3>{item.title}</h3><p className="muted small">{item.detail}</p></div></li>)}
            </ul>
          </section>
          <section className="card">
            <h2>Quand l’examen compte-t-il ?</h2>
            <DateTimeline />
          </section>
        </div>
      </div>
    </>
  );
}
