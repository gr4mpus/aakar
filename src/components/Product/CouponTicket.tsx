import { useEffect, useState } from 'react';
import Icon from '../Icon';
import { site } from '../../data/site';
import { useCart } from '../../state/cart';

const { code, percent, minSubtotal } = site.coupon;

export default function CouponTicket() {
  const { applyCoupon } = useCart();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {}
    applyCoupon(code);
    setCopied(true);
  };

  return (
    <div className="ticket">
      <svg className="ticket__edge" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H10V4A4 4 0 0 0 10 12V20A4 4 0 0 0 10 28V36A4 4 0 0 0 10 44V52A4 4 0 0 0 10 60V68A4 4 0 0 0 10 76V84A4 4 0 0 0 10 92V100H0Z" />
      </svg>
      <div className="ticket__body">
        <p className="ticket__label">Coupon</p>
        <p className="ticket__text">
          Use <b>{code}</b> for {percent}% off on order value above ₹{minSubtotal.toLocaleString('en-IN')}
        </p>
      </div>
      <button className={copied ? 'ticket__btn done' : 'ticket__btn'} type="button" onClick={copy}>
        <Icon name="copy" size={16} />
        <span>{copied ? 'Copied ✓' : `Copy ${code}`}</span>
      </button>
    </div>
  );
}
