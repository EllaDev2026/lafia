import stethoscope from '../../assets/welcome/stethoscope.png';

/** Décor : un stéthoscope posé sur un socle. */
export default function StethoscopePodium({ className = '' }) {
  return (
    <div className={`podium ${className}`} aria-hidden="true">
      <img src={stethoscope} alt="" />
      <span className="podium-base" />
    </div>
  );
}
