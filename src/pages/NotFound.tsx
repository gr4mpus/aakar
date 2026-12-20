import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main id="main" className="workshops" style={{ minHeight: '60vh', textAlign: 'center', paddingTop: '18vh' }}>
      <header className="section-head">
        <p className="eyebrow">404</p>
        <h1 className="h2">
          This page slipped <em>off the wheel.</em>
        </h1>
        <p className="section-head__sub">
          <Link className="btn" to="/#workshops">
            Explore workshops
          </Link>
        </p>
      </header>
    </main>
  );
}
