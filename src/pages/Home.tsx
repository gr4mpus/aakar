import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import Hero from '../components/Hero/Hero';
import WorkshopCard from '../components/Workshop/WorkshopCard';
import Promises from '../components/Promises';
import { workshops, categories, type Category } from '../data/workshops';

const counts = workshops.reduce<Record<string, number>>((m, w) => ((m[w.category] = (m[w.category] || 0) + 1), m), {});
const marquee = workshops.map((w) => w.title.replace(/:.*/, ''));
type Filter = 'all' | Category;

export default function Home() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');
  const grid = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Legacy hash links (#workshop/slug) → real workshop pages.
  useEffect(() => {
    const m = location.hash.match(/^#workshop\/([\w-]+)/);
    if (m) navigate(`/workshops/${m[1]}/`, { replace: true });
  }, [navigate]);

  // Category filter — visible cards fade back in on change.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    grid.current?.querySelectorAll<HTMLElement>('.ws-card:not([hidden])').forEach((c) => {
      c.classList.remove('refilter');
      void c.offsetWidth;
      c.classList.add('refilter', 'in');
    });
  }, [filter]);

  const filters: [Filter, string, number][] = [
    ['all', 'All', workshops.length],
    ...(Object.keys(categories) as Category[]).map((c) => [c, categories[c], counts[c]] as [Filter, string, number]),
  ];

  return (
    <main id="main">
      <Hero />

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((k) => marquee.map((t) => (
            <span key={`${k}-${t}`}>
              {t}
              <i>✦</i>
            </span>
          )))}
        </div>
      </div>

      <section id="workshops" className="workshops" aria-labelledby="ws-heading">
        <header className="section-head" data-reveal="">
          <p className="eyebrow">{workshops.length} hands-on workshops</p>
          <h2 id="ws-heading" className="h2">
            Pick your medium, <em>make it yours.</em>
          </h2>
          <p className="section-head__sub">
            Every session is guided, beginner-friendly and comes with all materials. Tap a workshop to see slots.
          </p>
        </header>

        <div className="filters" role="group" aria-label="Filter workshops">
          {filters.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              className={filter === key ? 'filter is-on' : 'filter'}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label} <sup>{n}</sup>
            </button>
          ))}
        </div>

        <div className="ws-grid" ref={grid}>
          {workshops.map((w, i) => (
            <WorkshopCard key={w.slug} w={w} index={i} hidden={filter !== 'all' && w.category !== filter} />
          ))}
        </div>
      </section>

      <section className="steps" aria-labelledby="steps-heading">
        <header className="section-head" data-reveal="">
          <p className="eyebrow">How it works</p>
          <h2 id="steps-heading" className="h2">
            From lump of clay <em>to keepsake.</em>
          </h2>
        </header>
        <ol className="steps__list">
          {[
            ['01', 'Choose your medium', 'Clay, canvas or resin — pick what calls to you.'],
            ['02', 'Book a slot', 'Choose a date and time, add friends, and confirm in a tap.'],
            ['03', 'Create & take it home', 'Arrive, get guided by our artists, and leave with your own piece.'],
          ].map(([n, h, p], i) => (
            <li key={n} data-reveal="" style={{ '--d': i * 120 } as CSSProperties}>
              <b>{n}</b>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>

      <Promises />
    </main>
  );
}
