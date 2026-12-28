import { Link } from 'react-router';
import Header from '../components/layout/Header.jsx';

const STEPS = [
  { to: '/fichiers', title: 'Ajouter les fichiers', text: 'Donnez les 4 fichiers à LAFIA.' },
  { to: '/qualite', title: 'Nettoyage', text: 'LAFIA enlève ou corrige les erreurs.' },
  { to: '/confidentialite', title: 'Confidentialité', text: 'LAFIA cache l’identité des patients.' },
  { to: '/recherche', title: 'Poser une question', text: 'Vous demandez combien de patients correspondent.' },
  { to: '/resultat', title: 'Résultat final', text: 'Vous voyez la réponse à la question du hackathon.' },
];
const TERMS = [
  ['SNOMED', 'Code international des diagnostics.'],
  ['RxNorm', 'Code des médicaments.'],
  ['LOINC', 'Code des examens de laboratoire et des mesures.'],
  ['HbA1c', 'Examen sanguin qui reflète la glycémie moyenne des deux à trois derniers mois.'],
];

export default function Documentation() {
  return (
    <>
      <Header title="Aide" subtitle="Comment utiliser LAFIA, étape par étape." />
      <div className="panel">
        <section className="card section">
          <h2>Les étapes</h2>
          <ol className="doc-steps">{STEPS.map((step) => <li key={step.to}><Link to={step.to}>{step.title}</Link><p>{step.text}</p></li>)}</ol>
        </section>
        <section className="card section">
          <h2>Vocabulaire</h2>
          <dl className="detail-list">{TERMS.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
        </section>
        <section className="card section">
          <h2>À savoir</h2>
          <p className="policy">LAFIA fonctionne sur votre ordinateur : les fichiers ne partent pas sur Internet. Les originaux envoyés sont effacés après le nettoyage. La connexion est une démonstration et ne vérifie pas l’identité.</p>
        </section>
      </div>
    </>
  );
}
