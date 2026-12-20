import './Promises.css';
import Icon from './Icon';
import { promises } from '../data/site';

const tones = ['clay', 'olive', 'peach'];

export default function Promises() {
  return (
    <section className="promises" aria-label="Every Studio Akaar workshop includes">
      <ul className="promises__box" data-reveal="">
        {promises.map((p, i) => (
          <li key={p.text} className="promise">
            <span className={`promise__icon tone-${tones[i]}`}>
              <Icon name={p.icon === 'leaf' ? 'sprig' : p.icon} size={28} />
            </span>
            <span className="promise__text">{p.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
