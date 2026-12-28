import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import QueryResponse, { toError, toResponse } from '../components/research/QueryResponse.jsx';
import { OPERATORS } from '../data/specification.js';
import { useAsync } from '../hooks/useAsync.js';
import { getCatalog, runResearchQuery } from '../services/platformService.js';
import { ANY, buildPayload, describeQuery, EMPTY_QUERY, EXAMPLE_QUERY, getValueError, isEmpty, mergeCatalog, SECTIONS } from '../utils/query.js';

const IDLE = { status: 'idle' };

export default function ResearchQuery() {
  const { result } = useAsync(getCatalog); // si le serveur est arrêté, la liste du cahier des charges reste disponible
  const catalog = useMemo(() => mergeCatalog(result), [result]);
  const [query, setQuery] = useState(EMPTY_QUERY);
  const [valueError, setValueError] = useState(null);
  const [response, setResponse] = useState(IDLE);
  const request = useRef(0); // ignore une réponse devenue obsolète
  const form = useRef(null);
  useEffect(() => () => { request.current += 1; }, []);

  const replace = (next) => { request.current += 1; setQuery(next); setValueError(null); setResponse(IDLE); };
  const change = (id, values) => replace({ ...query, [id]: { ...query[id], ...values } });
  const { medication, lab } = query;

  const run = async () => {
    const problem = getValueError(query);
    setValueError(problem);
    if (problem) { form.current.elements.value.focus(); return; }
    const current = ++request.current;
    setResponse({ status: 'loading' });
    let next;
    try { next = toResponse(await runResearchQuery(buildPayload(query))); } catch (error) { next = toError(error); }
    if (current === request.current) setResponse(next);
  };

  const check = (id, name, label) => (
    <label className="check"><input type="checkbox" checked={query[id][name]} onChange={(event) => change(id, { [name]: event.target.checked })} />{label}</label>
  );

  return (
    <>
      <Header title="Poser une question" subtitle="C’est ici que le chercheur demande combien de patients correspondent." />
      <div className="panel">
        <div className="query-layout">
          <form ref={form} className="card section" noValidate onSubmit={(event) => { event.preventDefault(); run(); }}>
            <div className="section-head">
              <h2>Qui cherchez-vous ?</h2>
              <button type="button" className="btn-link" onClick={() => replace(EXAMPLE_QUERY)}>Essayer un exemple</button>
            </div>
            {SECTIONS.map(({ id, title }) => (
              <fieldset key={id} className="query-block">
                <legend className="sr-only">{title}</legend>
                <div className="field">
                  <label htmlFor={id}>{title}</label>
                  <select id={id} className="select" value={query[id].code} onChange={(event) => change(id, { code: event.target.value, ...(id === 'lab' && { unit: catalog.lab.find((item) => item.code === event.target.value)?.unit ?? '' }) })}>
                    <option value={ANY}>Peu importe</option>
                    {catalog[id].map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
                  </select>
                </div>
                {id === 'medication' && medication.code !== ANY && check('medication', 'adult', 'Avait 18 ans ou plus au début du médicament')}
                {id === 'lab' && lab.code !== ANY && (
                  <>
                    <div className="lab-fields">
                      <div className="field">
                        <label htmlFor="operator">Résultat</label>
                        <select id="operator" className="select" value={lab.operator} onChange={(event) => change('lab', { operator: event.target.value })}>
                          {OPERATORS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <label htmlFor="value">Valeur{lab.unit && ` (${lab.unit})`}</label>
                        <input id="value" className="input" inputMode="decimal" placeholder="Ex. 5,7" value={lab.value} aria-invalid={Boolean(valueError)} aria-describedby={valueError ? 'value-error' : undefined} onChange={(event) => change('lab', { value: event.target.value })} />
                        {valueError && <span id="value-error" className="field-error">{valueError}</span>}
                      </div>
                    </div>
                    {medication.code !== ANY && check('lab', 'afterMedication', 'Examen fait après le début du médicament')}
                  </>
                )}
              </fieldset>
            ))}
          </form>

          <section className="card query-side">
            <h2>Votre question</h2>
            <p className="query-text">{describeQuery(query, catalog)}</p>
            <button type="button" className="btn btn-primary" disabled={isEmpty(query) || response.status === 'loading'} onClick={() => form.current.requestSubmit()}><Search size={18} />Chercher</button>
            <div className="query-answer" aria-live="polite"><QueryResponse response={response} onRetry={run} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
