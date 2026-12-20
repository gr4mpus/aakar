import { useEffect, useRef, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../styles/product.css';
import Icon from '../components/Icon';
import Gallery from '../components/Product/Gallery';
import CouponTicket from '../components/Product/CouponTicket';
import BookingForm from '../components/Product/BookingForm';
import { workshops, categories, defaults, inr } from '../data/workshops';
import { refundPolicy } from '../data/site';
import NotFound from './NotFound';

const Brush = () => (
  <svg className="brushline" data-parallax="" viewBox="0 0 280 10" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M2 6Q95 1 190 6T276 4" />
  </svg>
);

export default function Workshop() {
  const { slug } = useParams();
  const index = workshops.findIndex((x) => x.slug === slug);
  const w = workshops[index];
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const dock = useRef<HTMLDivElement>(null);

  // Sticky dock on mobile: visible while the booking panel is off-screen.
  useEffect(() => {
    if (!form.current || !title.current || !dock.current) return;
    let pastTop = false;
    let bookVisible = false;
    const update = () => dock.current?.classList.toggle('show', pastTop && !bookVisible);
    const a = new IntersectionObserver(([e]) => {
      bookVisible = e.isIntersecting;
      update();
    });
    const b = new IntersectionObserver(([e]) => {
      pastTop = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    });
    a.observe(form.current);
    b.observe(title.current);
    return () => {
      a.disconnect();
      b.disconnect();
      dock.current?.classList.remove('show');
    };
  }, [slug]);

  if (!w) return <NotFound />;

  const off = Math.round((1 - w.price / w.mrp) * 100);
  const story = [
    { key: 'do', title: 'What you’ll do', icon: 'vase', items: w.whatYoullDo ?? w.tags },
    { key: 'inc', title: 'What’s included', icon: 'sparkle', items: w.included ?? defaults.included },
    ...(w.takeHome ? [{ key: 'home', title: 'Take-home details', icon: 'box', items: w.takeHome }] : []),
    { key: 'for', title: 'Perfect for', icon: 'heart', items: w.perfectFor ?? defaults.perfectFor },
  ];

  return (
    <main id="main" className="pdp" style={{ '--accent': `var(--${w.accent})` } as CSSProperties}>
      <nav className="pdp-back" aria-label="Breadcrumb">
        <Link to="/#workshops">
          <Icon name="back" size={18} /> Back to all workshops
        </Link>
      </nav>

      <div className="pdp-switch" aria-label="Other workshops">
        {workshops.map((o) => (
          <Link
            key={o.slug}
            to={`/workshops/${o.slug}/`}
            className={o.slug === w.slug ? 'pdp-switch__pill is-on' : 'pdp-switch__pill'}
            aria-current={o.slug === w.slug ? 'page' : undefined}
          >
            {o.title.replace(/:.*/, '')}
          </Link>
        ))}
      </div>

      <div className="pdp-grid">
        {/* key: a fresh gallery (scroll position, caption) per workshop */}
        <Gallery key={w.slug} w={w} index={index} />

        <section className="info" aria-labelledby="pdp-title">
          <div className="info__meta">
            <span className="ws-cat">{categories[w.category]} workshop</span>
          </div>
          <h1 id="pdp-title" className="info__title" ref={title}>
            {w.title}
          </h1>
          <Brush />

          <div className="info__price">
            <strong>{inr(w.price)}</strong>
            <del>{inr(w.mrp)}</del>
            <span className="info__off">{off}% off</span>
            <small>per person</small>
          </div>

          <CouponTicket />

          <p className="info__lead">{w.lead}</p>

          <ul className="info__pills">
            <li>
              <Icon name="clock" size={18} /> {w.duration}
            </li>
            <li>
              <Icon name="users" size={18} /> {w.audience}
            </li>
            <li>
              <Icon name="jar" size={18} /> All materials included
            </li>
          </ul>

          <BookingForm key={w.slug} ref={form} w={w} />
        </section>
      </div>

      {/* Story & policy cards */}
      <div className="story" key={w.slug}>
        {story.map((s, i) => (
          <section
            key={s.key}
            className={`story-card story-card--${s.key}`}
            data-reveal=""
            style={{ '--d': (i % 2) * 110 } as CSSProperties}
            aria-labelledby={`st-${s.key}`}
          >
            <h2 id={`st-${s.key}`}>
              <Icon name={s.icon} size={22} /> {s.title}
            </h2>
            <Brush />
            <ul data-stagger="">
              {s.items.map((it) => (
                <li key={it}>
                  <Icon name={s.icon} size={15} />
                  {it}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {w.optional && (
          <section className="story-card story-card--opt" data-reveal="" aria-labelledby="st-opt">
            <h2 id="st-opt">
              <Icon name="sparkle" size={22} /> Optional
            </h2>
            <p>{w.optional}</p>
          </section>
        )}
        <section className="story-card story-card--policy" data-reveal="" aria-labelledby="st-policy">
          <h2 id="st-policy">
            <Icon name="calendar" size={22} /> Refund & rescheduling policy
          </h2>
          <Brush />
          <ol className="policy" data-stagger="">
            {refundPolicy.tiers.map((t, i) => (
              <li key={i} className={`policy__tier policy__tier--${i}`}>
                <span>{t.when}</span>
                <b>{t.what}</b>
              </li>
            ))}
          </ol>
          <p className="policy__note">
            <Icon name="sparkle" size={15} /> {refundPolicy.note}
          </p>
        </section>
      </div>

      {/* Mobile sticky booking bar */}
      <div className="dock" ref={dock} aria-hidden="true">
        <span className="dock__price">
          <small>{w.title}</small>
          <b>{inr(w.price)}</b>
        </span>
        <a className="btn" href="#book" tabIndex={-1}>
          Book a slot
        </a>
      </div>
    </main>
  );
}
