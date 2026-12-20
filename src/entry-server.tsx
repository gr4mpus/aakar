// Build-time entry: renders each route to HTML (see scripts/prerender.mjs).
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { headFor, headHtml } from './lib/head';
import { fontHead } from './lib/fonts';
import { workshops } from './data/workshops';

export const routes = ['/', ...workshops.map((w) => `/workshops/${w.slug}/`)];

export function render(url: string) {
  const html = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  return { html, head: `${fontHead}\n    ${headHtml(headFor(url))}` };
}
