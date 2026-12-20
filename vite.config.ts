import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// Preact stands in for React (react / react-dom imports are aliased to
// preact/compat): same component code, ~10x smaller download.
export default defineConfig({
  plugins: [preact({ prerender: { enabled: false } })],
  server: { port: 4321 },
  ssr: { noExternal: ['react-router', 'react-router-dom'] },
});
