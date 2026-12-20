import { Route, Routes } from 'react-router-dom';
import './styles/tokens.css';
import './lib/fonts';
import { CartProvider } from './state/cart';
import Layout from './components/Layout';
import Home from './pages/Home';
import Workshop from './pages/Workshop';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <CartProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="workshops/:slug" element={<Workshop />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
