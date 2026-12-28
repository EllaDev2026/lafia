import boiteArriere from '../../assets/welcome/boite-arriere.png';
import boiteAvant from '../../assets/welcome/boite-avant.png';
import capsule from '../../assets/welcome/capsule.png';
import coeur from '../../assets/welcome/coeur.png';
import comprimeVert from '../../assets/welcome/comprime-vert.png';
import comprime from '../../assets/welcome/comprime.png';
import flacon from '../../assets/welcome/flacon.png';
import pot from '../../assets/welcome/pot.png';
import seringue from '../../assets/welcome/seringue.png';
import stethoscope from '../../assets/welcome/stethoscope.png';

// Cadre de l'image d'origine : x de 280 à 600, y de 20 à 570.
const FRAME = { x: 280, y: 20, width: 320, height: 550 };
const OPENING = { x: 437, y: 428 }; // ouverture de la boîte
const OBJECTS = [
  { src: stethoscope, x: 312, y: 186, w: 206, h: 206 },
  { src: comprime, x: 438, y: 336, w: 35, h: 30 },
  { src: coeur, x: 435, y: 104, w: 73, h: 72 },
  { src: seringue, x: 366, y: 96, w: 50, h: 115 },
  { src: comprimeVert, x: 531, y: 148, w: 39, h: 46 },
  { src: capsule, x: 288, y: 80, w: 76, h: 58 },
  { src: pot, x: 506, y: 54, w: 42, h: 60 },
  { src: flacon, x: 386, y: 26, w: 62, h: 62 },
];
const percent = (value, total) => `${(value / total) * 100}%`;

/** Les objets s'envolent de la boîte puis y reviennent (animation dans welcome.css). */
export default function MedicalKit() {
  return (
    <div className="kit" aria-hidden="true">
      <img className="kit-box" src={boiteArriere} alt="" />
      {OBJECTS.map((item, index) => (
        <img
          key={item.src}
          className="kit-object"
          src={item.src}
          alt=""
          style={{
            left: percent(item.x - FRAME.x, FRAME.width),
            top: percent(item.y - FRAME.y, FRAME.height),
            width: percent(item.w, FRAME.width),
            '--dx': percent(OPENING.x - item.x - item.w / 2, item.w),
            '--dy': percent(OPENING.y - item.y - item.h / 2, item.h),
            '--turn': index % 2 ? '50deg' : '-50deg',
            animationDelay: `${index * 0.14}s`,
          }}
        />
      ))}
      <img className="kit-box" src={boiteAvant} alt="" />
      <span className="kit-shadow" />
    </div>
  );
}
