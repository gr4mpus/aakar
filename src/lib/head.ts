// Per-route <head> data. Used at build time (pre-rendered HTML for search
// engines and link previews) and in the browser on every client-side navigation.
import { workshops, categories, img } from '../data/workshops';
import { site } from '../data/site';
import { inr } from './format';

export type Head = { title: string; description: string; image?: string; jsonLd: object[]; path: string };

const homeDescription =
  'Hands-on pottery, sculpture and painting workshops at Studio Akaar — wheel pottery, canvas painting, kintsugi, resin jewellery and more. Beginner-friendly, all materials included. Book your slot.';

export function headFor(pathname: string): Head {
  const m = pathname.match(/^\/workshops\/([\w-]+)\/?$/);
  const w = m && workshops.find((x) => x.slug === m[1]);
  if (w) {
    const url = `${site.url}/workshops/${w.slug}/`;
    return {
      path: `/workshops/${w.slug}/`,
      title: `${w.title} Workshop — ${w.duration.replace(' session', '')}, ${inr(w.price)} | Studio Akaar`,
      description: `${w.lead} ${w.audience}. All materials included. Book your slot at Studio Akaar.`,
      image: img(w.photos[0], 1200, 630),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `${w.title} Workshop`,
          description: w.lead,
          image: w.photos.map((p) => img(p, 1200, 900)),
          brand: { '@type': 'Brand', name: site.name },
          category: `${categories[w.category]} workshop`,
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'INR',
            price: w.price,
            availability: w.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Workshops', item: `${site.url}/#workshops` },
            { '@type': 'ListItem', position: 2, name: w.title, item: url },
          ],
        },
      ],
    };
  }
  if (pathname === '/' || pathname === '') {
    return {
      path: '/',
      title: 'Studio Akaar — Pottery, Sculpture & Painting Workshops | Bookings Open',
      description: homeDescription,
      image: img(workshops[0].photos[0], 1200, 630),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ArtsAndCraftsStore',
          name: site.name,
          slogan: site.tagline,
          url: site.url,
          logo: `${site.url}/favicon.svg`,
          description: homeDescription,
          priceRange: '₹699–₹1249',
          currenciesAccepted: 'INR',
          ...(site.instagram ? { sameAs: [site.instagram] } : {}),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Studio Akaar workshops',
          itemListElement: workshops.map((w, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${site.url}/workshops/${w.slug}/`,
            name: w.title,
          })),
        },
      ],
    };
  }
  return { path: pathname, title: 'Page not found | Studio Akaar', description: homeDescription, jsonLd: [] };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Serialised tags for the pre-rendered HTML. */
export function headHtml(h: Head) {
  const canonical = new URL(h.path, site.url).href;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Studio Akaar" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    h.image ? `<meta property="og:image" content="${esc(h.image)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...h.jsonLd.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ');
}

/** Keeps the live document's <head> in step after a client-side navigation. */
export function applyHead(h: Head) {
  document.title = h.title;
  const canonical = new URL(h.path, site.url).href;
  const set = (sel: string, attr: string, value: string | undefined) => {
    const el = document.head.querySelector(sel);
    if (el && value !== undefined) el.setAttribute(attr, value);
  };
  set('meta[name="description"]', 'content', h.description);
  set('link[rel="canonical"]', 'href', canonical);
  set('meta[property="og:title"]', 'content', h.title);
  set('meta[property="og:description"]', 'content', h.description);
  set('meta[property="og:url"]', 'content', canonical);
  set('meta[property="og:image"]', 'content', h.image);
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
  for (const d of h.jsonLd) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(d);
    document.head.append(s);
  }
}
