import { useEffect, useRef } from 'react';

/** Silent looping clip layered over a card's poster image. It loads only when
 *  the card comes near the screen, plays only while visible, and is skipped
 *  entirely for reduced-motion or data-saver visitors (the poster stays). */
export default function CardVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduce || saveData) return;
    const onPlaying = () => v.classList.add('is-playing');
    v.addEventListener('playing', onPlaying);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener('playing', onPlaying);
      v.pause();
    };
  }, [src]);
  return <video ref={ref} className="ws-photo__video" muted loop playsInline preload="none" aria-hidden="true" />;
}
