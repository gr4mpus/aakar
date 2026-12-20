// Workshop page: photo carousel, slot booking, coupon copy, sticky dock.
import { applyCoupon, prettyDate } from './cart';
import { waLink } from '../data/site';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

// ---------- Carousel (native scroll-snap; buttons/thumbs just scroll) ----------
const gallery = document.querySelector<HTMLElement>('[data-gallery]');
if (gallery) {
  const track = gallery.querySelector<HTMLElement>('[data-track]')!;
  const slides = [...track.children] as HTMLElement[];
  const thumbs = [...gallery.querySelectorAll<HTMLButtonElement>('[data-thumb]')];
  const caption = gallery.querySelector<HTMLElement>('[data-caption]:not(li)')!;
  const count = gallery.querySelector<HTMLElement>('[data-count]')!;
  let current = 0;

  const go = (i: number) => {
    const n = (i + slides.length) % slides.length;
    track.scrollTo({ left: n * track.clientWidth, behavior: 'smooth' });
  };
  const setActive = (i: number) => {
    if (i === current) return;
    current = i;
    count.textContent = String(i + 1);
    caption.textContent = slides[i].dataset.caption || '';
    caption.classList.remove('swap');
    void caption.offsetWidth;
    caption.classList.add('swap');
    thumbs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
  };
  // The active slide is derived from scroll position, so swipes, buttons and
  // keyboard all stay in sync.
  let raf = 0;
  track.addEventListener(
    'scroll',
    () =>
      (raf ||= requestAnimationFrame(() => {
        raf = 0;
        setActive(Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
      })),
    { passive: true },
  );

  gallery.querySelector('[data-prev]')!.addEventListener('click', () => go(current - 1));
  gallery.querySelector('[data-next]')!.addEventListener('click', () => go(current + 1));
  thumbs.forEach((t, i) => t.addEventListener('click', () => go(i)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'ArrowLeft') go(current - 1);
  });
}

// ---------- Coupon copy ----------
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) =>
  btn.addEventListener('click', async () => {
    const code = btn.dataset.copy!;
    try {
      await navigator.clipboard.writeText(code);
    } catch {}
    applyCoupon(code);
    btn.classList.add('done');
    btn.querySelector('[data-copy-label]')!.textContent = 'Copied ✓';
    setTimeout(() => {
      btn.classList.remove('done');
      btn.querySelector('[data-copy-label]')!.textContent = `Copy ${code}`;
    }, 2200);
  }),
);

// ---------- Booking ----------
const pad = (n: number) => String(n).padStart(2, '0');
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** "6:00 pm" → minutes since midnight. */
const toMinutes = (t: string) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + Number(m[2]);
};

const form = document.querySelector<HTMLFormElement>('[data-book]');
if (form) {
  const { title } = form.dataset as Record<string, string>;
  const price = Number(form.dataset.price);
  const maxQty = Number(form.dataset.max) || 10;
  const days = Number(form.dataset.days) || 10;
  const qtyOut = form.querySelector<HTMLOutputElement>('[data-qty-out]')!;
  const [minus, plus] = form.querySelectorAll<HTMLButtonElement>('[data-qty]');
  const wa = form.querySelector<HTMLAnchorElement>('[data-wa]')!;
  const timeInputs = [...form.querySelectorAll<HTMLInputElement>('input[name="time"]')];
  let qty = 1;

  // Today + the following days, built from the visitor's clock.
  const now = new Date();
  const todayIso = isoOf(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const anyLeftToday = timeInputs.some((i) => toMinutes(i.value) > nowMin);
  const datesBox = form.querySelector<HTMLElement>('[data-dates]')!;
  for (let k = 0; k < days; k++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k);
    const label = document.createElement('label');
    label.className = 'date-pill';
    label.innerHTML = `<input type="radio" name="date" value="${isoOf(d)}"><span><small></small><b></b><small></small></span>`;
    const [dow, mon] = label.querySelectorAll('small');
    dow.textContent = k === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    label.querySelector('b')!.textContent = String(d.getDate());
    mon.textContent = d.toLocaleDateString('en-IN', { month: 'short' });
    const input = label.querySelector('input')!;
    // Today is only bookable while it still has a slot ahead.
    if (k === 0 && !anyLeftToday) input.disabled = true;
    datesBox.append(label);
  }
  form.querySelector<HTMLInputElement>('input[name="date"]:not(:disabled)')!.checked = true;

  // Slots earlier than "now" are closed on today's date only.
  const refreshTimes = () => {
    const date = String(new FormData(form).get('date') || '');
    timeInputs.forEach((i) => (i.disabled = date === todayIso && toMinutes(i.value) <= nowMin));
    const chosen = timeInputs.find((i) => i.checked);
    if (!chosen || chosen.disabled) {
      const first = timeInputs.find((i) => !i.disabled);
      if (first) first.checked = true;
    }
  };

  const sync = () => {
    refreshTimes();
    const fd = new FormData(form);
    const date = String(fd.get('date') || '');
    const time = String(fd.get('time') || '');
    form.querySelector('[data-date-out]')!.textContent = date ? prettyDate(date) : '';
    form.querySelector('[data-time-out]')!.textContent = time;
    qtyOut.textContent = String(qty);
    minus.disabled = qty <= 1;
    plus.disabled = qty >= maxQty;
    form.querySelector('[data-subtotal]')!.textContent = inr(price * qty);
    wa.href = waLink(
      `Hey Studio Akaar,\nWe're looking to book ${qty} ${qty > 1 ? 'slots' : 'slot'} for ${title} on ${prettyDate(date)} at ${time}. Is it available?`,
    );
  };
  form.addEventListener('change', sync);
  form.querySelectorAll<HTMLButtonElement>('[data-qty]').forEach((b) =>
    b.addEventListener('click', () => {
      qty = Math.min(maxQty, Math.max(1, qty + Number(b.dataset.qty)));
      qtyOut.classList.remove('tick');
      void qtyOut.offsetWidth;
      qtyOut.classList.add('tick');
      sync();
    }),
  );
  // Online booking is "coming soon": the cart button stays disabled.
  form.addEventListener('submit', (e) => e.preventDefault());
  sync();

  // Sticky dock on mobile: visible while the booking panel is off-screen.
  const dock = document.querySelector<HTMLElement>('[data-dock]');
  if (dock) {
    let pastTop = false;
    let bookVisible = false;
    const update = () => dock.classList.toggle('show', pastTop && !bookVisible);
    new IntersectionObserver(([e]) => {
      bookVisible = e.isIntersecting;
      update();
    }).observe(form);
    new IntersectionObserver(([e]) => {
      pastTop = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    }).observe(document.querySelector('.info__title')!);
  }
}
