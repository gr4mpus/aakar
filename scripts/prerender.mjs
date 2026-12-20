// Writes a real HTML file for every route (fast first paint, full content for
// search engines), plus 404.html and the sitemap. React hydrates each page and
// handles navigation from there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render, routes } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);

const page = (url) => {
  const { html, head } = render(url);
  return template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
};

for (const url of routes) {
  const file = path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(url));
  console.log('prerendered', url);
}
fs.writeFileSync(path.join(dist, '404.html'), page('/404/'));

const site = 'https://aakar.rahulprasad.co.in';
const urls = routes.map((u) => `<url><loc>${site}${u}</loc></url>`).join('');
fs.writeFileSync(path.join(dist, 'sitemap-0.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
fs.writeFileSync(
  path.join(dist, 'sitemap-index.xml'),
  `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${site}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
