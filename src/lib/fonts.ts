// Latin subsets only — ₹ and other symbols fall back to the system font
// instead of pulling a second ~20KB latin-ext file per family.
import '@fontsource/cormorant-garamond/latin-600.css';
import jakartaUrl from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import cormorantUrl from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2?url';

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
export const jakartaFace = `@font-face{font-family:'Plus Jakarta Sans Variable';font-style:normal;font-display:swap;font-weight:200 800;src:url(${jakartaUrl}) format('woff2');unicode-range:${LATIN}}`;

export const fontHead = [
  `<style>${jakartaFace}</style>`,
  `<link rel="preload" href="${cormorantUrl}" as="font" type="font/woff2" crossorigin />`,
  `<link rel="preload" href="${jakartaUrl}" as="font" type="font/woff2" crossorigin />`,
].join('\n    ');
