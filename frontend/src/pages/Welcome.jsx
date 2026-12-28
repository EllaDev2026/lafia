import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import question from '../assets/welcome/question.jpg';
import reponse from '../assets/welcome/reponse.jpg';
import BrandName from '../components/layout/BrandName.jsx';
import MedicalKit from '../components/welcome/MedicalKit.jsx';
import { useSession } from '../hooks/useSession.jsx';

const SLIDE_DURATION = 7000;
const SLIDES = ['Présentation', 'La question', 'La réponse'];

function SlideContent({ index }) {
  if (index === 0) {
    return (
      <div className="slide slide-kit">
        <div className="slide-text"><BrandName /><p>La santé commence par de bonnes données.</p></div>
        <MedicalKit />
      </div>
    );
  }
  const isQuestion = index === 1;
  return (
    <div className="slide slide-person">
      <img src={isQuestion ? question : reponse} alt={isQuestion ? 'Une médecin qui réfléchit' : 'Un médecin qui lève le doigt pour répondre'} />
      <p className={`bubble ${isQuestion ? 'is-question' : 'is-answer'}`}>
        {isQuestion
          ? 'Combien de patients diabétiques ont encore un taux de sucre élevé après le début de leur traitement ?'
          : 'LAFIA nettoie les données et compte pour vous, sans jamais dévoiler l’identité d’un patient.'}
      </p>
    </div>
  );
}

export default function Welcome() {
  const { connected, finishIntro } = useSession();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  // Choisir un point arrête le défilement, pour laisser le temps de lire.
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isLast = index === SLIDES.length - 1;

  const leave = () => { finishIntro(); navigate(connected ? '/' : '/connexion', { replace: true }); };
  const next = () => (isLast ? leave() : setIndex(index + 1));

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(next, SLIDE_DURATION);
    return () => clearTimeout(timer);
  }); // relancé à chaque affichage : `next` dépend de la diapositive

  return (
    <main className={`welcome is-slide-${index}`}>
      <h1 className="sr-only">Bienvenue sur LAFIA</h1>
      <div className="welcome-stage" aria-live={playing ? 'off' : 'polite'}><SlideContent key={index} index={index} /></div>
      <div className="welcome-bar">
        <div className="dots">
          {SLIDES.map((label, position) => <button key={label} type="button" aria-label={`Image ${position + 1} : ${label}`} aria-current={position === index ? 'true' : undefined} onClick={() => { setPlaying(false); setIndex(position); }} />)}
        </div>
        {!isLast && <button type="button" className="btn btn-secondary" onClick={leave}>{connected ? 'Tableau de bord' : 'Se connecter'}</button>}
        <button type="button" className="btn btn-primary" onClick={next}>{isLast ? (connected ? 'Tableau de bord' : 'Se connecter') : 'Suivant'}<ArrowRight size={18} /></button>
      </div>
    </main>
  );
}
