import { Link } from 'react-router-dom';
import './Footer.css';
import Icon from './Icon';
import { site, waLink } from '../data/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner" data-reveal="">
        {/* The full Studio Akaar logo (official artwork) */}
        <svg className="site-footer__logo" viewBox="0 0 500 712" width="150" height="214" role="img" aria-label="Studio Akaar — Create. Connect. Express.">
          <use href="#i-logo" />
        </svg>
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
      </div>
    </footer>
  );
}
