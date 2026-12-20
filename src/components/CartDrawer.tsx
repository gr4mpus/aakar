import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import './CartDrawer.css';
import Icon from './Icon';
import { useCart } from '../state/cart';
import { site, waLink } from '../data/site';
import { inr, prettyDate } from '../lib/format';

const { code, percent, minSubtotal } = site.coupon;

export default function CartDrawer() {
  const { items, totals: t, remove, applyCoupon, close, dialogRef } = useCart();
  const [invalid, setInvalid] = useState(false);
  const empty = items.length === 0;
  // The “invalid code” note lasts until the cart changes again.
  useEffect(() => setInvalid(false), [items]);

  const onCoupon = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('code') as HTMLInputElement;
    setInvalid(!applyCoupon(input.value));
  };

  const msg = [
    'Hi Studio Akaar! I’d like to book:',
    ...items.map((it) => `• ${it.title} — ${prettyDate(it.date)}, ${it.time} × ${it.qty} (${inr(it.price * it.qty)})`),
    t.disc ? `Coupon ${code}: −${inr(t.disc)}` : '',
    `Total: ${inr(t.total)}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <dialog
      ref={dialogRef}
      className="cart"
      aria-labelledby="cart-title"
      onClick={(e) => e.target === e.currentTarget && close() /* backdrop click */}
    >
      <div className="cart__panel">
        <header className="cart__head">
          <div>
            <p className="eyebrow">Your studio cart</p>
            <h2 id="cart-title" className="cart__title">
              Booked slots
            </h2>
          </div>
          <button className="cart__close" type="button" onClick={close} aria-label="Close cart">
            <Icon name="x" />
          </button>
        </header>

        <div className="cart__body">
          <ul className="cart__items">
            {items.map((it, i) => (
              <li key={`${it.slug}-${it.date}-${it.time}`} className="cart-item">
                <img alt="" width="64" height="64" loading="lazy" src={it.photo} />
                <div>
                  <h3>{it.title}</h3>
                  <p>
                    {prettyDate(it.date)} · {it.time} · {it.qty} {it.qty > 1 ? 'guests' : 'guest'}
                  </p>
                  <b>{inr(it.price * it.qty)}</b>
                </div>
                <button type="button" aria-label="Remove" onClick={() => remove(i)}>
                  <svg className="icon" width="16" height="16">
                    <use href="#i-x" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          <div className="cart__empty" hidden={!empty}>
            <Icon name="vase" size={44} />
            <p>Your cart is as empty as an unthrown pot.</p>
            <Link className="btn btn--ghost" to="/#workshops" onClick={close}>
              Explore workshops
            </Link>
          </div>
        </div>

        <footer className="cart__foot" hidden={empty}>
          <form className="cart__coupon" onSubmit={onCoupon}>
            <label className="sr-only" htmlFor="coupon-input">
              Coupon code
            </label>
            <input id="coupon-input" name="code" placeholder="Coupon code" autoComplete="off" autoCapitalize="characters" />
            <button className="btn btn--ghost" type="submit">
              Apply
            </button>
          </form>
          <p className={t.disc ? 'cart__hint ok' : 'cart__hint'}>
            {invalid ? (
              <>That code isn’t valid. Try {code}.</>
            ) : t.disc ? (
              <>
                <b>{code}</b> applied — you save {inr(t.disc)} ✦
              </>
            ) : empty ? (
              <>
                Use <b>{code}</b> for {percent}% off on orders above ₹{minSubtotal.toLocaleString('en-IN')}.
              </>
            ) : (
              <>
                Add {inr(Math.max(0, minSubtotal + 1 - t.sub))} more to unlock <b>{code}</b> ({percent}% off).
              </>
            )}
          </p>
          <dl className="cart__sums">
            <div>
              <dt>Subtotal</dt>
              <dd>{inr(t.sub)}</dd>
            </div>
            <div className="cart__discount" hidden={!t.disc}>
              <dt>
                {code} ({percent}% off)
              </dt>
              <dd>−{inr(t.disc)}</dd>
            </div>
            <div className="cart__total">
              <dt>Total</dt>
              <dd>{inr(t.total)}</dd>
            </div>
          </dl>
          <a className="btn cart__checkout" href={waLink(msg)} target="_blank" rel="noopener">
            <Icon name="whatsapp" /> Confirm booking on WhatsApp
          </a>
          <p className="cart__note">
            Online payments are launching soon. Until then, our team confirms your slot and payment over WhatsApp.
          </p>
        </footer>
      </div>
    </dialog>
  );
}
