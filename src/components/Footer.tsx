import { Link } from 'react-router-dom';
import './Footer.css';
import Icon from './Icon';
import { site, waLink } from '../data/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner" data-reveal="">
        {/* The full Studio Akaar logo (official artwork) */}
        <div className="site-footer__logo-card">
          <svg className="site-footer__logo" viewBox="0 0 500 712" width="140" height="199" role="img" aria-label="Studio Akaar — Create. Connect. Express.">
            <use href="#i-logo" />
          </svg>
        </div>
        <div className="site-footer__links">
          <Link className="pill" to="/#workshops">
            <Icon name="vase" size={16} /> Workshops
          </Link>
          <a className="pill" href={waLink('Hi Studio Akaar! I’d like to know more about your workshops.')} target="_blank" rel="noopener">
            <Icon name="whatsapp" size={16} /> WhatsApp
          </a>
          {site.instagram && (
            <a className="pill" href={site.instagram} target="_blank" rel="noopener">
              <Icon name="instagram" size={16} /> Instagram
            </a>
          )}
        </div>
        <p className="site-footer__fine" suppressHydrationWarning>
          © {new Date().getFullYear()} Studio Akaar. Handmade with clay, colour & care.
        </p>
        <p className="site-footer__credit">
          Crafted and managed by{' '}
          <a href="https://rahulprasad.co.in/" target="_blank" rel="noopener">
            Rahul
            <Icon name="external" size={13} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
