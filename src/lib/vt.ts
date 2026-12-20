import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';

// Page-to-page morphs on desktop only; phones get a plain, instant navigation.
const desktopVT = () =>
  typeof document !== 'undefined' &&
  'startViewTransition' in document &&
  matchMedia('(hover: hover) and (pointer: fine)').matches;

/** onClick for a <Link>: on desktop, swaps pages inside a View Transition so
 *  the photo morphs from the card into the gallery. */
export function useViewTransitionClick(to: string) {
  const navigate = useNavigate();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!desktopVT() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    document.startViewTransition(() => flushSync(() => navigate(to)));
  };
}
