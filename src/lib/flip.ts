// Phone card → workshop-page morph (hand-built; mobile browsers handle View
// Transitions + scrolling unreliably).
//
//   1. lift   — a copy of the tapped card's photo / current video frame rises
//               and grows slightly in place while a cream veil hides the page.
//   2. load   — the workshop page renders underneath, scrolled to the top, and
//               we wait (briefly) for its first gallery image.
//   3. swap   — still held in place, the copy dissolves (0.2 s) into the
//               gallery's own first image, so only one picture ever travels
//               (two different crops in flight would ghost into a double image).
//   4. fly    — that image glides and reshapes into the gallery frame; the veil lifts.
//   5. land   — the copy dissolves onto the real gallery.

const EASE_LIFT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const EASE_FLY = 'cubic-bezier(0.65, 0, 0.25, 1)';
const T_LIFT = 300;
const T_SWAP = 200;
const T_FLY = 620;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

/** A still copy of what the card shows: the current video frame, or the photo. */
function cardLayer(frameEl: HTMLElement): HTMLElement {
  const video = frameEl.querySelector<HTMLVideoElement>('video.is-playing');
  const img = frameEl.querySelector<HTMLImageElement>('img')!;
  const source = video && video.readyState >= 2 ? video : img;
  const cs = getComputedStyle(source);
  let el: HTMLElement;
  if (source instanceof HTMLVideoElement) {
    const c = document.createElement('canvas');
    c.width = source.videoWidth;
    c.height = source.videoHeight;
    c.getContext('2d')!.drawImage(source, 0, 0);
    el = c;
  } else {
    const copy = new Image();
    copy.src = img.currentSrc || img.src;
    el = copy;
  }
  Object.assign(el.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: cs.objectPosition,
    transform: cs.transform === 'none' ? '' : cs.transform,
  });
  return el;
}

/** The gallery's first image (or the first video's poster), styled like the original. */
async function galleryLayer(maxWait: number): Promise<{ el: HTMLImageElement; frameEl: HTMLElement; ready: boolean } | null> {
  const frameEl = document.querySelector<HTMLElement>('.gallery__frame');
  const slide = document.querySelector<HTMLElement>('.gallery__slide');
  if (!frameEl || !slide) return null;
  const media = slide.querySelector<HTMLImageElement | HTMLVideoElement>('img, video')!;
  const src = media instanceof HTMLImageElement ? media.currentSrc || media.src : media.poster;
  const img = new Image();
  img.src = src;
  await Promise.race([img.decode().catch(() => {}), wait(maxWait)]);
  const ready = img.complete && img.naturalWidth > 0;
  const cs = getComputedStyle(media);
  Object.assign(img.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: cs.objectPosition,
    transform: cs.transform === 'none' ? '' : cs.transform,
    opacity: '0',
  });
  return { el: img, frameEl, ready };
}

/** Runs the phone morph. `go` performs the route change (synchronously). */
export async function flipToWorkshop(cardFrame: HTMLElement, go: () => void) {
  const from = cardFrame.getBoundingClientRect();
  const fromRadius = getComputedStyle(cardFrame).borderRadius;

  // Veil over the page, and the floating copy above it.
  const veil = document.createElement('div');
  Object.assign(veil.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '90',
    background: 'var(--cream, #faf3eb)',
    opacity: '0',
    pointerEvents: 'none',
  });
  const fly = document.createElement('div');
  Object.assign(fly.style, {
    position: 'fixed',
    zIndex: '91',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    borderRadius: fromRadius,
    overflow: 'hidden',
    pointerEvents: 'none',
    willChange: 'transform, left, top, width, height, border-radius',
    boxShadow: '0 0 0 rgba(28,27,25,0)',
    background: 'var(--sand, #efe2d3)',
  });
  fly.append(cardLayer(cardFrame));
  document.body.append(veil, fly);
  cardFrame.style.visibility = 'hidden';

  // 1. lift: grow a little in place, cast a soft shadow; the veil covers the page.
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_LIFT, easing: 'ease', fill: 'forwards' });
  await fly.animate(
    [
      { transform: 'scale(1)', boxShadow: '0 0 0 rgba(28,27,25,0)' },
      { transform: 'scale(1.06)', boxShadow: '0 30px 60px -24px rgba(28,27,25,0.45)' },
    ],
    { duration: T_LIFT, easing: EASE_LIFT, fill: 'forwards' },
  ).finished;

  // 2. load: switch route underneath (the layout scrolls to the top), wait for the gallery.
  go();
  await frame();
  const target = await galleryLayer(450);
  if (!target) {
    veil.remove();
    fly.remove();
    return;
  }
  const { el: galleryImg, frameEl: galleryFrame, ready } = target;
  galleryFrame.style.visibility = 'hidden';
  fly.append(galleryImg);
  await frame();
  const to = galleryFrame.getBoundingClientRect();
  const toRadius = getComputedStyle(galleryFrame).borderRadius;

  // 3. swap: still lifted in place, dissolve to the gallery's own image — but only
  //    once it has really loaded. On a slow connection the card's picture flies
  //    instead and simply dissolves onto the gallery at the end (never a blank box).
  if (ready) {
    const cardEl = fly.firstElementChild as HTMLElement;
    await galleryImg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_SWAP, easing: 'ease', fill: 'forwards' }).finished;
    cardEl.remove();
  } else {
    galleryImg.remove();
  }

  // 4. fly: from the (lifted) card box to the gallery frame; the veil lifts underneath.
  const fromBox = {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    borderRadius: fromRadius,
    transform: 'scale(1.06)',
    boxShadow: '0 30px 60px -24px rgba(28,27,25,0.45)',
  };
  const toBox = {
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
    borderRadius: toRadius,
    transform: 'scale(1)',
    boxShadow: '0 0 0 rgba(28,27,25,0)',
  };
  const flight = fly.animate([fromBox, toBox], { duration: T_FLY, easing: EASE_FLY, fill: 'forwards' });
  veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T_FLY * 0.75, delay: T_FLY * 0.2, easing: 'ease', fill: 'forwards' });
  await flight.finished;

  // 5. land: reveal the real gallery under the copy, then dissolve the copy.
  galleryFrame.style.visibility = '';
  await frame();
  await fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ready ? 160 : 320, easing: 'ease', fill: 'forwards' }).finished;
  fly.remove();
  veil.remove();
}
