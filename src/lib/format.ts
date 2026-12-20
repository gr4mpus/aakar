export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const prettyDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const pad2 = (n: number) => String(n).padStart(2, '0');
