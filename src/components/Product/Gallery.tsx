import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import Stamp from '../Workshop/Stamp';
import { img, srcset, type Workshop } from '../../data/workshops';
import { HERO_VT } from '../../lib/vt';

// Photo carousel on native scroll-snap; buttons/thumbs just scroll, and the
// active slide is derived from scroll position so swipes stay in sync.
export default function Gallery({ w, index }: { w: Workshop; index: number }) {
  const track = useRef<HTMLUListElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);
  const n = w.photos.length;

  const go = (i: number) => {
    const t = track.current!;
    t.scrollTo({ left: ((i + n) % n) * t.clientWidth, behavior: 'smooth' });
  };

  useEffect(() => {
    const t = track.current!;
    let raf = 0;
    const onScroll = () =>
      (raf ||= requestAnimationFrame(() => {
        raf = 0;
        setCurrent(Math.min(n - 1, Math.round(t.scrollLeft / t.clientWidth)));
      }));
    t.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      t.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  // Video slides play only while they are the slide on screen.
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.current!.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
      const li = v.closest('li')!;
      const mine = [...li.parentElement!.children].indexOf(li) === current;
      if (mine && !reduce) v.play().catch(() => {});
      else v.pause();
    });
  }, [current]);

  // Caption swap animation.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const c = caption.current!;
    c.classList.remove('swap');
    void c.offsetWidth;
    c.classList.add('swap');
  }, [current]);

  return (
    <section className="gallery" aria-label={`${w.title} photos`} data-parallax="">
      <div className="gallery__stage">
        <span className="gallery__blob" />
        <div className="gallery__frame" style={{ viewTransitionName: HERO_VT }}>
          <ul
            className="gallery__track"
            ref={track}
            tabIndex={0}
            aria-live="polite"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') go(current + 1);
              if (e.key === 'ArrowLeft') go(current - 1);
            }}
          >
            {w.photos.map((p, i) => (
              <li key={i} className="gallery__slide">
                {p.video ? (
                  <video
                    className="gallery__video"
                    src={`/media/workshops/${p.video}.mp4`}
                    poster={img(p, 900, 1100)}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-label={`${w.title}: ${p.caption}`}
                  />
                ) : (
                <img
                  src={img(p, 900, 1100)}
                  style={p.pos ? { objectPosition: p.pos } : undefined}
                  srcSet={srcset(p, 1.22, [400, 600, 900, 1200])}
                  sizes="(min-width: 960px) 520px, 100vw"
                  width="900"
                  height="1100"
                  alt={`${w.title}: ${p.caption}`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  decoding="async"
                />
                )}
              </li>
            ))}
          </ul>
          <div className="gallery__bar">
            <span className="gallery__caption" ref={caption}>
              {w.photos[current].caption}
            </span>
            {n > 1 && (
              <span className="gallery__count">
                <b>{current + 1}</b>/{n}
              </span>
            )}
          </div>
          {n > 1 && (
            <>
          <button className="gallery__nav gallery__nav--prev" type="button" onClick={() => go(current - 1)} aria-label="Previous photo">
              <Icon name="chev-l" />
            </button>
            <button className="gallery__nav gallery__nav--next" type="button" onClick={() => go(current + 1)} aria-label="Next photo">
              <Icon name="chev-r" />
            </button>
            </>
          )}
        </div>
        <Stamp
          id={`pdp-${w.slug}`}
          text="STUDIO AKAAR • HANDCRAFTED SESSION • "
          center={String(index + 1).padStart(2, '0')}
          className="gallery__stamp"
        />
      </div>
      {n > 1 && (
      <div className="gallery__thumbs" role="tablist" aria-label="Choose photo">
        {w.photos.map((p, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            className="gallery__thumb"
            aria-selected={i === current}
            aria-label={`Photo ${i + 1}: ${p.caption}`}
            onClick={() => go(i)}
          >
            <img src={img(p, 160, 160)} style={p.pos ? { objectPosition: p.pos } : undefined} width="80" height="80" alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      )}
    </section>
  );
}
