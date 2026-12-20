import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Header.css';
import MiniMark from './MiniMark';
import Icon from './Icon';
import { useCart } from '../state/cart';

export default function Header() {
  const { count, open, bump } = useCart();
  const btn = useRef<HTMLButtonElement>(null);

  // Little pop on the bag whenever something is added.
  useEffect(() => {
    if (!bump || !btn.current) return;
    btn.current.classList.remove('bump');
    void btn.current.offsetWidth;
    btn.current.classList.add('bump');
  }, [bump]);

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <Link className="brand" to="/" aria-label="Studio Akaar — home">
          <MiniMark size={30} />
          {/* "STUDIO akaar" lettering from the logo artwork */}
          <svg className="brand__word" viewBox="0 0 432 124" width="98" height="28" aria-hidden="true">
            <use href="#i-wordmark" />
          </svg>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link to="/#workshops">Workshops</Link>
          <button ref={btn} className="cart-btn" type="button" onClick={open} aria-label="Open your bookings cart">
            <Icon name="bag" size={20} />
            <span className="cart-btn__count" hidden={count === 0}>
              {count}
            </span>
          </button>
        </nav>
      </div>
      <span className="site-header__progress" data-progress="" aria-hidden="true" />
    </header>
  );
}
