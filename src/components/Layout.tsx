import { useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import './Layout.css';
import Sprite from './Sprite';
import Ambient from './Ambient';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import { startMotion } from '../lib/motion';
import { applyHead, headFor } from '../lib/head';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Layout() {
  const { pathname, hash } = useLocation();
  const firstLoad = useRef(true);

  // New page: update <head>, then jump to the top (or to #hash) like a normal page load.
  useIsoLayoutEffect(() => {
    // The first page comes pre-rendered; the browser handles its scroll.
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    applyHead(headFor(pathname));
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    // 'instant': the page-wide smooth scrolling must not animate this jump.
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  // Same-page hash links (e.g. "Workshops" while already on the home page).
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  // Scroll motion re-scans each page once it has rendered.
  useEffect(() => startMotion(), [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sprite />
      <Ambient />
      <Header />
      <div className="shell">
        <Outlet />
      </div>
      <Footer />
      <CartDrawer />
    </>
  );
}
