// Studio cart: kept in localStorage (a per-device convenience until bookings
// move to the backend), shared through React context.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { site } from '../data/site';

export interface CartItem {
  slug: string;
  title: string;
  photo: string;
  date: string; // ISO yyyy-mm-dd
  time: string;
  qty: number;
  price: number;
}
type State = { items: CartItem[]; coupon: string };

const KEY = 'akaar-cart-v1';
const { code, percent, minSubtotal } = site.coupon;

function read(): State {
  try {
    return { items: [], coupon: '', ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { items: [], coupon: '' };
  }
}

type Cart = State & {
  count: number;
  totals: { sub: number; disc: number; total: number; eligible: boolean };
  add: (item: CartItem) => void;
  remove: (index: number) => void;
  applyCoupon: (raw: string) => boolean;
  open: () => void;
  close: () => void;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  bump: number;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  // Starts empty on the server and on first paint, then loads from storage.
  const [state, setState] = useState<State>({ items: [], coupon: '' });
  const [bump, setBump] = useState(0);
  const loaded = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setState(read());
    loaded.current = true;
    const onStorage = (e: StorageEvent) => e.key === KEY && setState(read());
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const add = useCallback((item: CartItem) => {
    setState((s) => {
      const items = s.items.map((i) => ({ ...i }));
      const same = items.find((i) => i.slug === item.slug && i.date === item.date && i.time === item.time);
      if (same) same.qty += item.qty;
      else items.push(item);
      return { ...s, items };
    });
    setBump((b) => b + 1);
  }, []);
  const remove = useCallback((index: number) => setState((s) => ({ ...s, items: s.items.filter((_, i) => i !== index) })), []);
  const applyCoupon = useCallback((raw: string) => {
    const c = raw.trim().toUpperCase();
    setState((s) => ({ ...s, coupon: c }));
    return c === code;
  }, []);
  const open = useCallback(() => dialogRef.current?.showModal(), []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  const value = useMemo<Cart>(() => {
    const sub = state.items.reduce((s, i) => s + i.price * i.qty, 0);
    const eligible = sub > minSubtotal;
    // The coupon unlocks automatically once the subtotal crosses the threshold.
    const disc = eligible ? (sub * percent) / 100 : 0;
    return {
      ...state,
      count: state.items.reduce((s, i) => s + i.qty, 0),
      totals: { sub, disc, total: sub - disc, eligible },
      add,
      remove,
      applyCoupon,
      open,
      close,
      dialogRef,
      bump,
    };
  }, [state, bump, add, remove, applyCoupon, open, close]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}
