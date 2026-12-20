import { forwardRef, useEffect, useMemo, useState } from 'react';
import Icon from '../Icon';
import { schedule, waLink } from '../../data/site';
import type { Workshop } from '../../data/workshops';
import { inr, pad2, prettyDate } from '../../lib/format';

const isoOf = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
/** "6:00 pm" → minutes since midnight. */
const toMinutes = (t: string) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + Number(m[2]);
};

/** `off`: a weekday the studio is closed (shown with a CLOSED stamp). `closed`: not bookable for any reason. */
type Day = { iso: string; dow: string; day: number; mon: string; closed: boolean; off: boolean };

/** Today + the next days, from the visitor's clock. Today is only bookable
 *  while it still has a slot ahead; earlier slots are closed on today only. */
function useSchedule(times: string[]) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []); // client only: the build has no "today"

  return useMemo(() => {
    if (!now) return { days: [] as Day[], todayIso: '', nowMin: 0 };
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const anyLeftToday = times.some((t) => toMinutes(t) > nowMin);
    const days: Day[] = Array.from({ length: schedule.days }, (_, k) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k);
      return {
        iso: isoOf(d),
        dow: k === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
        day: d.getDate(),
        mon: d.toLocaleDateString('en-IN', { month: 'short' }),
        off: (schedule.closedWeekdays as readonly number[]).includes(d.getDay()),
        closed: (schedule.closedWeekdays as readonly number[]).includes(d.getDay()) || (k === 0 && !anyLeftToday),
      };
    });
    return { days, todayIso: isoOf(now), nowMin };
  }, [now, times]);
}

const BookingForm = forwardRef<HTMLFormElement, { w: Workshop }>(function BookingForm({ w }, ref) {
  const times = w.times ?? schedule.times;
  const { days, todayIso, nowMin } = useSchedule(times);
  const [date, setDate] = useState('');
  const [time, setTime] = useState(times[0]);
  const [qty, setQty] = useState(1);
  const [tick, setTick] = useState(0);

  // Pick the first open date once the days exist.
  useEffect(() => {
    if (!date && days.length) setDate(days.find((d) => !d.closed)!.iso);
  }, [days, date]);

  const slotClosed = (t: string) => date === todayIso && toMinutes(t) <= nowMin;
  // Keep the chosen time valid when the date changes.
  useEffect(() => {
    if (slotClosed(time)) {
      const open = times.find((t) => !slotClosed(t));
      if (open) setTime(open);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, nowMin]);

  const step = (d: number) => {
    setQty((q) => Math.min(schedule.maxQty, Math.max(1, q + d)));
    setTick((t) => t + 1);
  };

  const wa = waLink(
    `Hey Studio Akaar,\nWe're looking to book ${qty} ${qty > 1 ? 'slots' : 'slot'} for ${w.title} on ${date ? prettyDate(date) : ''} at ${time}. Is it available?`,
  );

  return (
    <form className="book" id="book" ref={ref} onSubmit={(e) => e.preventDefault() /* online booking: coming soon */}>
      <fieldset className="book__set">
        <legend>
          <span>Select date</span>
          <output>{date ? prettyDate(date) : ''}</output>
        </legend>
        <div className="book__dates">
          {days.map((d) => (
            <label key={d.iso} className={d.off ? 'date-pill is-off' : 'date-pill'}>
              <input type="radio" name="date" value={d.iso} disabled={d.closed} checked={date === d.iso} onChange={() => setDate(d.iso)} />
              <span>
                <small>{d.dow}</small>
                <b>{d.day}</b>
                <small>{d.mon}</small>
              </span>
              {d.off && (
                <em className="date-pill__stamp" aria-label="Closed">
                  Closed
                </em>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="book__set">
        <legend>
          <span>Select time</span>
          <output>{time}</output>
        </legend>
        <div className="book__times">
          {times.map((t) => (
            <label key={t} className="time-pill">
              <input type="radio" name="time" value={t} disabled={slotClosed(t)} checked={time === t} onChange={() => setTime(t)} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="book__row">
        <div className="stepper" role="group" aria-label="Number of participants">
          <button type="button" onClick={() => step(-1)} disabled={qty <= 1} aria-label="Fewer participants">
            <Icon name="minus" size={18} />
          </button>
          <output key={tick} className={tick ? 'tick' : undefined} aria-live="polite">
            {qty}
          </output>
          <button type="button" onClick={() => step(1)} disabled={qty >= schedule.maxQty} aria-label="More participants">
            <Icon name="plus" size={18} />
          </button>
        </div>
        <span className="book__sub">
          <small>Subtotal</small>
          <b>{inr(w.price * qty)}</b>
        </span>
      </div>

      <div className="book__ctas">
        <span className="soon">
          <button className="btn" type="submit" disabled aria-describedby="soon-tag">
            <Icon name="bag" /> Add to cart
          </button>
          <span className="soon__tag" id="soon-tag">
            Coming soon
          </span>
        </span>
        <a className="btn btn--ghost" href={wa} target="_blank" rel="noopener">
          <Icon name="whatsapp" /> Chat on WhatsApp
        </a>
      </div>
    </form>
  );
});

export default BookingForm;
