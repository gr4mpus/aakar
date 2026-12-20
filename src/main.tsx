// Browser entry: hydrates the pre-rendered page, then React Router takes over
// navigation (no full page reloads).
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { jakartaFace } from './lib/fonts';

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const root = document.getElementById('root')!;
if (root.firstElementChild) hydrateRoot(root, app);
else {
  // Dev server: no pre-rendered HTML, so add the font face here.
  const style = document.createElement('style');
  style.textContent = jakartaFace;
  document.head.append(style);
  createRoot(root).render(app);
}
