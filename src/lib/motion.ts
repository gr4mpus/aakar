// Shared motion engine. One passive, rAF-throttled scroll loop writes a few
// CSS variables; all motion itself is CSS (transform/opacity only).
//   --p    page progress 0…1           → [data-progress], .thread
//   --lift hero scroll-away 0…1         → [data-hero]
//   --py   element offset from centre  → visible [data-parallax] (-1…1)
// startMotion() scans the current page; the layout re-runs it after every
// route change and calls the returned cleanup first.
export function startMotion() {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The hero scroll-away is desktop-only; per-element parallax runs everywhere.
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- Reveal-once on enter ----
  const revealer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        revealer.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => revealer.observe(el));

  // ---- Scroll-linked variables ----
  const progressEls = [...document.querySelectorAll<HTMLElement | SVGElement>('[data-progress], .thread')];
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const header = document.querySelector<HTMLElement>('.site-header');
  const visible = new Set<HTMLElement>();
  const tracker = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement);
    queue();
  });
  if (!reduce) document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => tracker.observe(el));

  // Last value written per element/property: unchanged values are skipped,
  // so a still page costs nothing and a scrolling one only restyles what moved.
  const last = new WeakMap<Element, Record<string, string>>();
  const write = (el: HTMLElement | SVGElement, prop: string, value: string) => {
    let m = last.get(el);
    if (!m) last.set(el, (m = {}));
    if (m[prop] === value) return;
    m[prop] = value;
    el.style.setProperty(prop, value);
  };

  let raf = 0;
  function frame() {
    raf = 0;
    // Read everything first, then write — no layout thrash.
    const y = scrollY;
    const vh = innerHeight;
    const max = root.scrollHeight - vh;
    const heroH = hero?.offsetHeight || vh;
    const rects = [...visible].map((el) => [el, el.getBoundingClientRect()] as const);

    const p = max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : '0';
    for (const el of progressEls) write(el, '--p', p);
    // Header stays transparent while it floats over the video hero.
    header?.classList.toggle('is-over', !!hero && y < heroH - 70);
    if (hero && !reduce && fine) write(hero, '--lift', Math.min(1, y / heroH).toFixed(3));
    for (const [el, r] of rects) write(el, '--py', ((r.top + r.height / 2 - vh / 2) / vh).toFixed(3));
  }
  const queue = () => {
    raf ||= requestAnimationFrame(frame);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  queue();

  return () => {
    revealer.disconnect();
    tracker.disconnect();
    cancelAnimationFrame(raf);
    removeEventListener('scroll', queue);
    removeEventListener('resize', queue);
  };
}
