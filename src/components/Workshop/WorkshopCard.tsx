import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import './WorkshopCard.css';
import Stamp from './Stamp';
import CardVideo from './CardVideo';
import Icon from '../Icon';
import { categories, img, srcset, inr, type Workshop } from '../../data/workshops';
import { useViewTransitionClick } from '../../lib/vt';

type Props = { w: Workshop; index: number; hidden?: boolean };

export default function WorkshopCard({ w, index, hidden }: Props) {
  const num = String(index + 1).padStart(2, '0');
  const photo = w.photos[0];
  const card = photo.card ? `/media/workshops/${photo.card}` : '';
  const href = `/workshops/${w.slug}/`;
  const onOpen = useViewTransitionClick(href);

  // Warm the cache with the workshop page's first gallery image (the poster for
  // videos) as the card nears the screen, so the open animation lands instantly.
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const pre = new Image();
        pre.decoding = 'async';
        pre.src = img(photo, 900, 1100);
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [photo]);

  return (
    <article
      ref={cardRef}
      className={`ws-card shape-${index % 5}`}
      data-cat={w.category}
      data-reveal=""
      hidden={hidden}
      style={{ '--accent': `var(--${w.accent})`, '--d': (index % 2) * 90 } as CSSProperties}
    >
      <div className="ws-photo" data-parallax="">
        <span className="ws-photo__blob" />
        <div
          className="ws-photo__frame"
          data-align={(photo.cardAlign ?? [0, 0, 1, 1]).join(',')}
          data-look={!photo.card ? 'none' : w.slug === 'wheel-pottery' ? 'strong' : 'warm'}
        >
          <img
            src={card ? `${card}-720.jpg` : img(photo, 720, 540)}
            style={!card && photo.pos ? { objectPosition: photo.pos } : undefined}
            srcSet={card ? `${card}-720.jpg 720w, ${card}-1080.jpg 1080w` : srcset(photo, 0.75)}
            sizes="(min-width: 900px) 520px, 92vw"
            width="720"
            height="540"
            alt={`${w.title} workshop at Studio Akaar — ${photo.caption.toLowerCase()}`}
            loading={index < 1 ? 'eager' : 'lazy'}
            decoding="async"
          />
          {photo.cardVideo && <CardVideo src={`/media/workshops/${photo.cardVideo}.mp4`} />}
        </div>
        <Stamp id={w.slug} text={w.stamp} center={num} className="ws-photo__stamp" />
      </div>

      <div className="ws-body">
        <div className="ws-meta">
          <span className="ws-cat">{categories[w.category]}</span>
          <span className="pill">
            <Icon name="users" size={14} /> {w.audience}
          </span>
        </div>
        <h3 className="ws-title">
          <Link className="ws-link" to={href} onClick={onOpen}>
            {w.title}
          </Link>
        </h3>
        <svg className="brushline" data-parallax="" viewBox="0 0 280 10" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M2 6Q95 1 190 6T276 4" />
        </svg>
        <p className="ws-summary">{w.summary}</p>
        <ul className="ws-tags" data-stagger="">
          {w.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="ws-foot">
          <span className="ws-dur">
            <Icon name="clock" size={16} /> {w.duration.replace(' session', '')}
          </span>
          <span className="ws-price">
            <del>{inr(w.mrp)}</del>
            <strong>{inr(w.price)}</strong>
          </span>
          <span className="ws-cta" aria-hidden="true">
            Book <Icon name="arrow" size={16} />
          </span>
        </div>
      </div>
    </article>
  );
}
