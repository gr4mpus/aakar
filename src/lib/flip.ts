// Phone card → workshop-page morph.
//
//   1. lift  — a copy of the tapped card's picture (or its current video frame)
//              rises and grows slightly in place; a cream veil hides the page.
//   2. load  — the workshop page renders underneath, scrolled to the top.
//   3. align — the gallery's first image (or its video, jumped to the very same
//              moment as the card's video) is laid over the copy so that every
//              detail sits on the same spot: the card and gallery are crops of
//              the same photo, and `data-align` says exactly how they relate.
//              The two then cross-fade in place — nothing moves, nothing shifts.
//   4. grow  — the frame expands and glides to the carousel's position and size,
//              and the picture inside settles into the carousel's own framing.
//   5. land  — the real carousel is revealed under it (videos continue from the
//              same frame) and the copy dissolves.

const EASE_LIFT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const EASE_FLY = 'cubic-bezier(0.65, 0, 0.25, 1)';
const T_LIFT = 280;
const T_SWAP = 240;
const T_FLY = 640;
const LIFT = 1.05;
/** CSS versions of the colour treatment baked into the home cards. */
const LOOKS: Record<string, string> = {
  warm: 'contrast(1.12) saturate(1.2) brightness(1.03) sepia(0.05)',
  strong: 'contrast(1.25) saturate(1.35) brightness(0.95) sepia(0.06)',
  none: 'none',
};

type Box = { x: number; y: number; w: number; h: number };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
const px = (b: Box) => ({ left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });

/** Where an object-fit: cover element actually draws its picture, in viewport px. */
function contentBox(el: Element, nw: number, nh: number): Box {
  const r = el.getBoundingClientRect();
  const s = Math.max(r.width / nw, r.height / nh);
  const w = nw * s;
  const h = nh * s;
  const [ox, oy] = getComputedStyle(el)
    .objectPosition.split(' ')
    .map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
  return { x: r.left + (r.width - w) * (ox ?? 0.5), y: r.top + (r.height - h) * (oy ?? 0.5), w, h };
}

/** Still copy of what the card shows (video frame or photo), filling the frame like the original. */
function cardCopy(frameEl: HTMLElement) {
  const video = frameEl.querySelector<HTMLVideoElement>('video.is-playing');
  const img = frameEl.querySelector<HTMLImageElement>('img')!;
  const live = video && video.readyState >= 2 ? video : null;
  const source: HTMLElement = live ?? img;
  const nw = live ? live.videoWidth : img.naturalWidth;
  const nh = live ? live.videoHeight : img.naturalHeight;
  const cs = getComputedStyle(source);
  let el: HTMLElement;
  if (live) {
    const c = document.createElement('canvas');
    c.width = nw;
    c.height = nh;
    c.getContext('2d')!.drawImage(live, 0, 0);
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
  return { el, content: contentBox(source, nw, nh), time: live ? live.currentTime : null };
}

/** The gallery's first picture as a free-floating layer: an <img>, or for video
 *  slides a <video> parked on `time` (falls back to the poster if slow). */
async function galleryCopy(slide: HTMLElement, time: number | null, maxWait: number) {
  const vid = slide.querySelector<HTMLVideoElement>('video');
  const base = { position: 'absolute', opacity: '0', objectFit: 'fill', maxWidth: 'none', maxHeight: 'none' };
  if (vid) {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.src = vid.currentSrc || vid.src;
    Object.assign(v.style, base);
    const parked = new Promise<boolean>((res) => {
      v.addEventListener(
        'loadeddata',
        () => {
          v.addEventListener('seeked', () => res(true), { once: true });
          v.currentTime = time ?? 0;
        },
        { once: true },
      );
      v.addEventListener('error', () => res(false), { once: true });
    });
    v.load();
    const ok = await Promise.race([parked, wait(maxWait).then(() => false)]);
    if (ok) return { el: v as HTMLElement, nw: v.videoWidth, nh: v.videoHeight, video: v, real: vid };
  }
  const realImg = slide.querySelector('img');
  const src = vid ? vid.poster : realImg!.currentSrc || realImg!.src;
  const im = new Image();
  im.src = src;
  await Promise.race([im.decode().catch(() => {}), wait(maxWait)]);
  if (!(im.complete && im.naturalWidth)) return null;
  Object.assign(im.style, base);
  return { el: im as HTMLElement, nw: im.naturalWidth, nh: im.naturalHeight, video: null, real: vid };
}

/** Runs the phone morph. `go` performs the route change (synchronously). */
export async function flipToWorkshop(cardFrame: HTMLElement, go: () => void) {
  const frameBox = cardFrame.getBoundingClientRect();
  const fromRadius = getComputedStyle(cardFrame).borderRadius;
  const align = (cardFrame.dataset.align ?? '0,0,1,1').split(',').map(Number);
  const look = LOOKS[cardFrame.dataset.look ?? 'none'] ?? 'none';

  // The floating box starts exactly over the card frame; children use its local coords.
  const copy = cardCopy(cardFrame);
  const local = (b: Box, origin: Box): Box => ({ x: b.x - origin.x, y: b.y - origin.y, w: b.w, h: b.h });
  const start: Box = { x: frameBox.left, y: frameBox.top, w: frameBox.width, h: frameBox.height };
  const cardContent = local(copy.content, start);
  // Gallery picture laid exactly over the card picture (same subject, same spot).
  const aligned: Box = {
    x: cardContent.x + align[0] * cardContent.w,
    y: cardContent.y + align[1] * cardContent.h,
    w: align[2] * cardContent.w,
    h: align[3] * cardContent.h,
  };

  const veil = document.createElement('div');
  Object.assign(veil.style, { position: 'fixed', inset: '0', zIndex: '90', background: 'var(--cream, #faf3eb)', opacity: '0', pointerEvents: 'none' });
  const fly = document.createElement('div');
  Object.assign(fly.style, {
    position: 'fixed',
    zIndex: '91',
    ...px(start),
    borderRadius: fromRadius,
    overflow: 'hidden',
    pointerEvents: 'none',
    background: 'var(--sand, #efe2d3)',
    willChange: 'transform, left, top, width, height, border-radius',
    // iOS Safari loses the rounded clip (or drops the picture entirely) on moving
    // children of a transformed overflow:hidden box unless it gets its own mask.
    isolation: 'isolate',
    webkitMaskImage: '-webkit-radial-gradient(white, black)',
    maskImage: 'radial-gradient(white, black)',
  });
  fly.append(copy.el);
  document.body.append(veil, fly);
  cardFrame.style.visibility = 'hidden';
  const cleanup = () => {
    veil.remove();
    fly.remove();
  };

  // 1. lift
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_LIFT, easing: 'ease', fill: 'forwards' });
  const lifted = { transform: `scale(${LIFT})`, boxShadow: '0 30px 60px -24px rgba(28,27,25,0.45)' };
  await fly.animate([{ transform: 'scale(1)', boxShadow: '0 0 0 rgba(28,27,25,0)' }, lifted], {
    duration: T_LIFT,
    easing: EASE_LIFT,
    fill: 'forwards',
  }).finished;

  // 2. load
  go();
  await frame();
  const galleryFrame = document.querySelector<HTMLElement>('.gallery__frame');
  const slide = document.querySelector<HTMLElement>('.gallery__slide');
  if (!galleryFrame || !slide) return cleanup();
  galleryFrame.style.visibility = 'hidden';
  const g = await galleryCopy(slide, copy.time, 700);

  // Where the carousel draws its first picture, and its frame.
  await frame();
  const toFrame = galleryFrame.getBoundingClientRect();
  const end: Box = { x: toFrame.left, y: toFrame.top, w: toFrame.width, h: toFrame.height };
  const toRadius = getComputedStyle(galleryFrame).borderRadius;
  const realMedia = slide.querySelector<HTMLElement>('img, video')!;

  if (g) {
    // 3. align & cross-fade in place
    Object.assign(g.el.style, px(aligned), { filter: look });
    fly.append(g.el);
    await frame();
    await g.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_SWAP, easing: 'ease', fill: 'forwards' }).finished;
    copy.el.remove();
  }

  // 4. grow into the carousel
  const flight = fly.animate(
    [
      { ...px(start), borderRadius: fromRadius, ...lifted },
      { ...px(end), borderRadius: toRadius, transform: 'scale(1)', boxShadow: '0 0 0 rgba(28,27,25,0)' },
    ],
    { duration: T_FLY, easing: EASE_FLY, fill: 'forwards' },
  );
  if (g) {
    const target = local(contentBox(realMedia, g.nw, g.nh), end);
    g.el.animate([{ ...px(aligned), filter: look }, { ...px(target), filter: 'none' }], {
      duration: T_FLY,
      easing: EASE_FLY,
      fill: 'forwards',
    });
  }
  veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T_FLY * 0.75, delay: T_FLY * 0.2, easing: 'ease', fill: 'forwards' });
  await flight.finished;

  // 5. land: the carousel takes over from the same picture / video frame.
  const real = g?.real ?? slide.querySelector<HTMLVideoElement>('video');
  if (real) {
    real.pause();
    try {
      real.currentTime = g?.video ? g.video.currentTime : 0;
    } catch {}
  }
  galleryFrame.style.visibility = '';
  await frame();
  await frame();
  await fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: g ? 180 : 320, easing: 'ease', fill: 'forwards' }).finished;
  cleanup();
  real?.play().catch(() => {});
}
