import { ArrowRight } from 'lucide-react';
import Header from '../components/layout/Header.jsx';
import Accordion from '../components/common/Accordion.jsx';
import ThresholdDemo from '../components/privacy/ThresholdDemo.jsx';
import { PRIVACY_QUESTIONS, PROTECTIONS } from '../data/privacyRules.js';

const QUESTIONS = PRIVACY_QUESTIONS.map(({ id, title, text }) => ({ id, title, content: <p>{text}</p> }));

export default function PrivacySecurity() {
  return (
    <>
      <Header title="Confidentialité" subtitle="Personne ne doit pouvoir reconnaître un patient." />
      <div className="panel">
        <div className="split">
          <section className="card">
            <h2>Ce qui est caché</h2>
            <ul className="protections">
              {PROTECTIONS.map((item) => <li key={item.id}><strong>{item.field}</strong><ArrowRight size={18} aria-hidden="true" /><span>{item.result}</span></li>)}
            </ul>
          </section>
          <ThresholdDemo />
        </div>
        <section className="card">
          <h2>Pour comprendre</h2>
          <Accordion items={QUESTIONS} />
        </section>
      </div>
    </>
  );
}
