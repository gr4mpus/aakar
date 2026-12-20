// Studio-wide settings. Fill the TODOs before launch.
export const site = {
  name: 'Studio Akaar',
  tagline: 'Create. Connect. Express.',
  url: 'https://studioakaar.com',
  /** International format without "+" or spaces, e.g. "919876543210". Empty = WhatsApp lets the user pick a chat. */
  whatsapp: '918796772606',
  instagram: 'https://www.instagram.com/studioakaar.co/',
  coupon: { code: 'FLAT5', percent: 5, minSubtotal: 1400 },
} as const;

export const schedule = {
  /** How many upcoming days (starting today) are bookable. Dates are generated in the browser. */
  days: 10,
  times: ['11:30 am', '1:00 pm', '3:00 pm', '4:30 pm', '6:00 pm'],
  /** Most participants per booking request. */
  maxQty: 10,
  /** Days of the week the studio is closed (0 = Sunday … 6 = Saturday). */
  closedWeekdays: [1], // Mondays
};

export const refundPolicy = {
  tiers: [
    { when: '48+ hours before session', what: 'Full refund' },
    { when: '24 hours before session', what: '50% refund' },
    { when: 'Same-day cancellation', what: 'No refund' },
  ],
  note: 'Rescheduling is allowed only in exceptional cases and can be shifted to any available weekday session, subject to prior approval.',
};

export const promises = [
  { icon: 'vase', text: 'Take home your personalized creation' },
  { icon: 'jar', text: 'All materials included' },
  { icon: 'leaf', text: 'Fun, relaxing & beginner-friendly' },
] as const;

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
