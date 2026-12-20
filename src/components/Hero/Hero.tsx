import { useEffect, useRef } from 'react';
import './Hero.css';
import Logo from '../Logo/Logo';
import HandNote from './HandNote';
import Icon from '../Icon';

// Studio footage: portrait clip + poster on phones (<760px), landscape on larger screens.
const VIDEO = {
  poster: '/media/desktop-hero-poster.jpg',
  mobilePoster: '/media/mobile-hero-poster.jpg',
  mobile: '/media/mobile-hero-background.mp4',
  desktop: '/media/desktop-hero-background.mp4',
};

/** Video loads only after the page itself, never on Save-Data or reduced
 *  motion, picks the lighter file on phones, and pauses when off-screen. */
function useHeroVideo(ref: React.RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduce || saveData) return;
    let io: IntersectionObserver | undefined;
    const onPlaying = () => v.classList.add('is-playing');
    const start = () => {
      v.src = matchMedia('(min-width: 760px)').matches ? VIDEO.desktop : VIDEO.mobile;
      v.muted = true;
      v.addEventListener('playing', onPlaying, { once: true });
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
      io.observe(v);
    };
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });
    return () => {
      removeEventListener('load', start);
      v.removeEventListener('playing', onPlaying);
      io?.disconnect();
      v.pause();
    };
  }, [ref]);
}

export default function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  useHeroVideo(video);

  return (
    <section className="hero" data-hero="" aria-labelledby="hero-title">
      {/* Full-bleed video: poster paints instantly, video fades in once playing. */}
      <div className="hero__media" aria-hidden="true">
        <picture>
          <source media="(max-width: 759px)" srcSet={VIDEO.mobilePoster} />
          <img className="hero__poster" src={VIDEO.poster} alt="" fetchPriority="high" decoding="async" />
        </picture>
        <video ref={video} className="hero__video" muted loop playsInline preload="none" />
        <span className="hero__veil" />
      </div>

      <div className="hero__mark">
        <div className="hero__logo">
          <Logo id="hl" />
        </div>
        <div className="hero__note hero-fade">
          <HandNote />
        </div>
      </div>

      {/* Everything below the logo arrives together in one soft fade. */}
      <div className="hero__copy hero-fade">
        <h1 id="hero-title" className="hero__title">
          <span className="sr-only">Studio Akaar — pottery, sculpture and painting workshops. </span>
          <span className="hero__display">
            Bookings
            <br />
            open
          </span>
        </h1>
      </div>

      {/* Divider, note and calls to action. Desktop: right under the title.
          Phones: a small group pinned to the bottom of the video, so the centre
          holds only the logo and "Bookings open". */}
      <div className="hero__dock hero-fade">
        <div className="hero__rule" aria-hidden="true">
          <span />
        </div>

        {/* Phones only (desktop shows the note beside the logo). */}
        <div className="hero__note hero__note--m" aria-hidden="true">
          <HandNote id="handnote-m" />
        </div>

        <a className="brush-banner" href="#workshops">
          <svg className="brush-banner__paint" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 13C44 6 120 9 200 6C242 4 278 7 294 11L290 19L298 26L289 33L296 43C258 53 160 49 92 53C52 55 22 52 5 48L11 40L2 31L10 23Z" />
            <path className="streak" d="M14 9C80 5 170 6 280 4M20 51C90 55 180 50 270 52M2 16L-6 15M296 38L306 39" />
          </svg>
          <span className="brush-banner__text">
            Explore Our Workshops <Icon name="arrow" size={18} />
          </span>
        </a>

        <p className="hero__slot">
          <Icon name="calendar" size={26} />
          <span>Book your favourite slot today</span>
          <Icon name="sprig" size={22} className="hero__sprig" />
        </p>
      </div>

      <a className="hero__scroll hero-fade" href="#workshops" aria-label="Scroll to workshops">
        <span>Scroll</span>
        <svg viewBox="0 0 12 18" width="12" height="18" aria-hidden="true">
          <path d="M6 1v15M1 11l5 5 5-5" />
        </svg>
      </a>
    </section>
  );
}
