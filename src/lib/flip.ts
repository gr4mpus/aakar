// Phone card → workshop-page morph.
//
// Every moving picture is its own fixed-position layer, sized to the whole photo
// and cut down to the frame with clip-path (no clipping parent: Chrome and iOS
// Safari both mis-paint moving children of a clipped, resizing box).
//
//   1. lift  — the tapped card's picture (or its current video frame) grows a
//              little in place; a cream veil hides the page.
//   2. load  — the workshop page renders underneath, scrolled to the top.
//   3. align — the gallery's first photo (or its video, parked on the same
//              moment) is laid exactly over the card picture — the card is a crop
//              of the same photo and `data-align` says where — and fades in.
//              Nothing moves.
//   4. grow  — the frame glides to the carousel's position, size and shape while
//              the photo settles into the carousel's own framing.
//   5. land  — the real carousel is revealed under it and the layer dissolves.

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
const toBox = (r: DOMRect): Box => ({ x: r.left, y: r.top, w: r.width, h: r.height });
const grow = (b: Box, f: Box, k: number): Box => {
  const cx = f.x + f.w / 2;
  const cy = f.y + f.h / 2;
  return { x: cx + (b.x - cx) * k, y: cy + (b.y - cy) * k, w: b.w * k, h: b.h * k };
};

/** Corner radii of an element as px, "a b c d / e f g h". */
function radii(el: Element, w: number, h: number, k = 1) {
  const cs = getComputedStyle(el);
  const corners = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius];
  const v = (s: string, size: number) => (s.endsWith('%') ? (parseFloat(s) / 100) * size : parseFloat(s) || 0) * k;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const c of corners) {
    const [a, b = a] = c.split(' ');
    xs.push(v(a, w));
    ys.push(v(b, h));
  }
  return `${xs.map((n) => `${n.toFixed(2)}px`).join(' ')} / ${ys.map((n) => `${n.toFixed(2)}px`).join(' ')}`;
}

/** Keyframe for a layer drawn at `box`, cut to frame `f` with corner radii `r`. */
const kf = (box: Box, f: Box, r: string) => ({
  left: `${box.x}px`,
  top: `${box.y}px`,
  width: `${box.w}px`,
  height: `${box.h}px`,
  clipPath: `inset(${f.y - box.y}px ${box.x + box.w - f.x - f.w}px ${box.y + box.h - f.y - f.h}px ${f.x - box.x}px round ${r})`,
});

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

function layer(el: HTMLElement, z: number) {
  Object.assign(el.style, {
    position: 'fixed',
    zIndex: String(z),
    margin: '0',
    maxWidth: 'none',
    maxHeight: 'none',
    objectFit: 'fill',
    pointerEvents: 'none',
  });
  return el;
}

/** Still copy of what the card shows (current video frame or photo). */
function cardCopy(frameEl: HTMLElement) {
  const video = frameEl.querySelector<HTMLVideoElement>('video.is-playing');
  const img = frameEl.querySelector<HTMLImageElement>('img')!;
  const live = video && video.readyState >= 2 ? video : null;
  const nw = live ? live.videoWidth : img.naturalWidth;
  const nh = live ? live.videoHeight : img.naturalHeight;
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
  // Measured on screen, so the card's zoom/parallax transform is included.
  return { el: layer(el, 92), content: contentBox(live ?? img, nw, nh), time: live ? live.currentTime : null };
}

/** The gallery's first picture: an <img>, or for video slides a <video> parked
 *  on `time` (falls back to the poster image if slow). */
async function galleryCopy(slide: HTMLElement, time: number | null, maxWait: number) {
  const vid = slide.querySelector<HTMLVideoElement>('video');
  if (vid) {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.src = vid.currentSrc || vid.src;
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
    if (ok) return { el: layer(v, 93), nw: v.videoWidth, nh: v.videoHeight, video: v, real: vid };
  }
  const realImg = slide.querySelector('img');
  const im = new Image();
  im.src = vid ? vid.poster : realImg!.currentSrc || realImg!.src;
  await Promise.race([im.decode().catch(() => {}), wait(maxWait)]);
  if (!(im.complete && im.naturalWidth)) return null;
  return { el: layer(im, 93), nw: im.naturalWidth, nh: im.naturalHeight, video: null, real: vid };
}

/** Runs the phone morph. `go` performs the route change (synchronously). */
export async function flipToWorkshop(cardFrame: HTMLElement, go: () => void) {
  const start = toBox(cardFrame.getBoundingClientRect());
  const align = (cardFrame.dataset.align ?? '0,0,1,1').split(',').map(Number);
  const look = LOOKS[cardFrame.dataset.look ?? 'none'] ?? 'none';
  const lifted = grow(start, start, LIFT);
  const rStart = radii(cardFrame, start.w, start.h);
  const rLift = radii(cardFrame, start.w, start.h, LIFT);

  const copy = cardCopy(cardFrame);
  // Gallery photo laid exactly over the card photo (same subject, same spot).
  const aligned: Box = {
    x: copy.content.x + align[0] * copy.content.w,
    y: copy.content.y + align[1] * copy.content.h,
    w: align[2] * copy.content.w,
    h: align[3] * copy.content.h,
  };

  const veil = document.createElement('div');
  Object.assign(veil.style, { position: 'fixed', inset: '0', zIndex: '90', background: 'var(--cream, #faf3eb)', opacity: '0', pointerEvents: 'none' });
  // Plain backing shape (fills any gap where a photo doesn't cover the frame).
  const base = layer(document.createElement('div'), 91);
  base.style.background = 'var(--sand, #efe2d3)';
  Object.assign(base.style, kf(start, start, rStart));
  Object.assign(copy.el.style, kf(copy.content, start, rStart));
  document.body.append(veil, base, copy.el);
  cardFrame.style.visibility = 'hidden';
  const layers: HTMLElement[] = [veil, base, copy.el];
  const cleanup = () => layers.forEach((l) => l.remove());

  // 1. lift
  const opts = { duration: T_LIFT, easing: EASE_LIFT, fill: 'forwards' as const };
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_LIFT, easing: 'ease', fill: 'forwards' });
  base.animate([kf(start, start, rStart), kf(lifted, lifted, rLift)], opts);
  await copy.el.animate([kf(copy.content, start, rStart), kf(grow(copy.content, start, LIFT), lifted, rLift)], opts).finished;
  const alignedL = grow(aligned, start, LIFT);

  // 2. load
  go();
  await frame();
  const galleryFrame = document.querySelector<HTMLElement>('.gallery__frame');
  const slide = document.querySelector<HTMLElement>('.gallery__slide');
  if (!galleryFrame || !slide) return cleanup();
  galleryFrame.style.visibility = 'hidden';
  const g = await galleryCopy(slide, copy.time, 700);
  await frame();
  const end = toBox(galleryFrame.getBoundingClientRect());
  const rEnd = radii(galleryFrame, end.w, end.h);
  const realMedia = slide.querySelector<HTMLElement>('img, video')!;

  // 3. align & cross-fade in place
  let mover: HTMLElement = copy.el;
  let from = grow(copy.content, start, LIFT);
  let to: Box | null = null;
  if (g) {
    Object.assign(g.el.style, kf(alignedL, lifted, rLift), { filter: look, opacity: '0' });
    document.body.append(g.el);
    layers.push(g.el);
    await frame();
    await g.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T_SWAP, easing: 'ease', fill: 'forwards' }).finished;
    copy.el.remove();
    mover = g.el;
    from = alignedL;
    to = contentBox(realMedia, g.nw, g.nh);
  } else {
    // No gallery picture in time: the card picture grows to cover the carousel frame.
    const s = Math.max(end.w / from.w, end.h / from.h);
    to = { x: end.x + (end.w - from.w * s) / 2, y: end.y + (end.h - from.h * s) / 2, w: from.w * s, h: from.h * s };
  }

  // 4. grow into the carousel
  const fly = { duration: T_FLY, easing: EASE_FLY, fill: 'forwards' as const };
  base.animate([kf(lifted, lifted, rLift), kf(end, end, rEnd)], fly);
  const moverKf: Keyframe[] = [kf(from, lifted, rLift), kf(to, end, rEnd)];
  if (g) {
    moverKf[0].filter = look;
    moverKf[1].filter = 'none';
  }
  const flight = mover.animate(moverKf, fly);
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
  base.remove();
  await frame();
  await frame();
  await mover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: g ? 180 : 320, easing: 'ease', fill: 'forwards' }).finished;
  cleanup();
  real?.play().catch(() => {});
}
