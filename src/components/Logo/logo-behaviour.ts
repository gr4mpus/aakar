// Logo behaviour: off-screen pausing, desktop parallax, touch squish.
// Returns a cleanup so React can tear it down on unmount.
export function initLogo(svg: SVGSVGElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const s = svg.style;
  const vbW = svg.viewBox.baseVal.width;

  const io = new IntersectionObserver(([e]) => svg.classList.toggle('is-paused', !e.isIntersecting));
  io.observe(svg);

  let raf = 0;
  let nx = 0;
  let ny = 0;
  let u = 1;
  const paint = () => {
    raf = 0;
    s.setProperty('--nx', nx.toFixed(3));
    s.setProperty('--ny', ny.toFixed(3));
    s.setProperty('--u', u.toFixed(3));
  };
  const queue = () => (raf ||= requestAnimationFrame(paint));

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !fine.matches || reduce.matches) return;
    const r = svg.getBoundingClientRect();
    nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    u = vbW / r.width;
    queue();
  };
  const onLeave = () => {
    nx = ny = 0;
    queue();
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    svg.classList.remove('is-squish');
    void svg.getBoundingClientRect(); // restart the animation on rapid taps
    svg.classList.add('is-squish');
    if (reduce.matches) setTimeout(() => svg.classList.remove('is-squish'), 160);
  };
  // Touch only grants user activation on pointerup, so the haptic tick lives here.
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && navigator.userActivation?.isActive) navigator.vibrate?.(8);
  };
  const onEnd = (e: AnimationEvent) => {
    if (e.animationName === 'lg-squish') svg.classList.remove('is-squish');
  };
  const onVis = () => svg.classList.toggle('is-hidden', document.hidden);

  svg.addEventListener('pointermove', onMove);
  svg.addEventListener('pointerleave', onLeave);
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('pointerup', onUp);
  svg.addEventListener('animationend', onEnd);
  document.addEventListener('visibilitychange', onVis);

  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    svg.removeEventListener('pointermove', onMove);
    svg.removeEventListener('pointerleave', onLeave);
    svg.removeEventListener('pointerdown', onDown);
    svg.removeEventListener('pointerup', onUp);
    svg.removeEventListener('animationend', onEnd);
    document.removeEventListener('visibilitychange', onVis);
  };
}
