import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';

/** The shared-element name: the clicked card's photo and the workshop page's
 *  first gallery image. Only ever on one element per page at a time. */
export const HERO_VT = 'ws-hero';

const canMorph = () =>
  typeof document !== 'undefined' &&
  'startViewTransition' in document &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resolves once `img` is decoded, or after `ms` — never blocks navigation for long. */
const ready = (img: HTMLImageElement | null, ms: number) =>
  img && !(img.complete && img.naturalWidth)
    ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, ms))])
    : Promise.resolve();

/** Waits for the gallery's first photo (or the first video's poster) so the
 *  morph lands on a real image instead of an empty frame. */
async function galleryReady(ms = 500) {
  const first = document.querySelector('.gallery__slide');
  if (!first) return;
  const img = first.querySelector('img');
  if (img) return ready(img, ms);
  const poster = first.querySelector('video')?.getAttribute('poster');
  if (poster) {
    const p = new Image();
    p.src = poster;
    return ready(p, ms);
  }
}

/** onClick for a workshop card's link: swaps pages inside a View Transition so
 *  the card's photo/video glides and grows into the first gallery image. */
export function useViewTransitionClick(to: string) {
  const navigate = useNavigate();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!canMorph() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Tag only the clicked card, so it is the single element that travels.
    const frame = e.currentTarget.closest('.ws-card')?.querySelector<HTMLElement>('.ws-photo__frame');
    if (frame) frame.style.viewTransitionName = HERO_VT;
    const t = document.startViewTransition(async () => {
      if (frame) frame.style.viewTransitionName = '';
      flushSync(() => navigate(to));
      await galleryReady();
    });
    t.finished.finally(() => frame && (frame.style.viewTransitionName = ''));
  };
}
