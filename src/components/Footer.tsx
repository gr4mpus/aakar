import { Link } from 'react-router-dom';
import './Footer.css';
import MiniMark from './MiniMark';
import Icon from './Icon';
import { site, waLink } from '../data/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner" data-reveal="">
        <MiniMark size={56} />
        <p className="site-footer__word">
          Studio <span>akaar</span>
        </p>
        <p className="site-footer__tag">Create · Connect · Express</p>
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
