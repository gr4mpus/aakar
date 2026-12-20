// Workshop catalogue. Rendered at build time so every workshop is a real,
// indexable page. Later this module will read from the bookings backend
// (Supabase) instead of a static list — the page templates won't change.

export type Category = 'clay' | 'painting' | 'craft';
export type Accent = 'terracotta' | 'olive' | 'ochre';

export interface Photo {
  /** Unsplash photo id (placeholder until the studio's own photos arrive). */
  id?: string;
  /** Wikimedia Commons file path, e.g. "e/ea/Name.jpg" (public-domain artworks). */
  wiki?: string;
  /** Self-hosted photo in public/media/workshops: "<name>" → <name>-540/720/1080.jpg */
  local?: string;
  /** Optional landscape crop for the home-page card: "<name>" → <name>-720/1200.jpg */
  card?: string;
  /** Where this photo's gallery image sits relative to its home-card image, as
   *  [x, y, width, height] in card-image units — lets the open animation line the
   *  two up exactly (same subject, same spot) before it grows. Default: same image. */
  cardAlign?: [number, number, number, number];
  /** Looping clip for the home-page card: "<name>" → <name>.mp4, with the card image as its poster. */
  cardVideo?: string;
  /** Short looping clip for the workshop gallery: "<name>" → <name>.mp4 (the photo files are its poster). */
  video?: string;
  caption: string;
  /** CSS object-position, to frame a detail of the image. */
  pos?: string;
}

export interface Workshop {
  slug: string;
  title: string;
  summary: string;
  lead: string;
  category: Category;
  accent: Accent;
  mrp: number;
  price: number;
  stock: number;
  /** Overrides the studio-wide slot times. */
  times?: string[];
  duration: string;
  audience: string;
  stamp: string;
  tags: string[];
  photos: Photo[];
  whatYoullDo?: string[];
  included?: string[];
  takeHome?: string[];
  optional?: string;
  perfectFor?: string[];
}

export const categories: Record<Category, string> = {
  clay: 'Clay',
  painting: 'Painting',
  craft: 'Craft',
};

/** Studio-wide defaults used where a workshop has no specific list yet. */
export const defaults = {
  included: ['All materials and tools', 'Apron and workspace', 'Step-by-step guidance from our artists', 'Beginner-friendly setup'],
  perfectFor: ['Beginners', 'Date outings and friends', 'Mindful creative experiences', 'Birthday & team celebrations'],
};

// Public domain (Wikimedia Commons).
const STARRY = 'e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg';

export const workshops: Workshop[] = [
  {
    slug: 'wheel-pottery',
    title: 'Wheel Pottery',
    summary: 'Learn the art of wheel throwing and create your own ceramic masterpiece.',
    lead: 'Experience the calm of working on the pottery wheel—shape clay, center it, and create your own ceramic pieces with expert guidance.',
    category: 'clay',
    accent: 'terracotta',
    mrp: 1000,
    price: 799,
    stock: 2,
    duration: '75-90 Minutes session',
    audience: 'Age 3+ Beginner Friendly',
    stamp: 'WHEEL • THROWING • CERAMIC • ',
    tags: ['Potter’s wheel', 'Centering & pulling', '2 ceramic pieces'],
    photos: [
      { local: 'wheel-pottery', video: 'wheel-pottery', caption: 'Centering & shaping on the wheel', card: 'wheel-pottery-card', cardAlign: [0.0, -0.7654, 1.0, 1.6296], cardVideo: 'wheel-pottery-card' },
      { local: 'wheel-pottery-2', caption: 'Clay hands, happy faces' },
      { local: 'wheel-pottery-3', caption: 'Your creations, ready to take home' },
      { local: 'wheel-pottery-4', caption: 'Smiles, vases & bowls from one session' },
    ],
    whatYoullDo: ['Learn wheel throwing basics', 'Create 2 unique pottery pieces', 'Explore simple bowls and free-form designs'],
    included: ['Pottery wheel access', 'Premium white stoneware clay', 'Tools and apron', 'Step-by-step guidance', 'Beginner-friendly setup'],
    takeHome: ['Take your unfired pieces home once dried', 'Safe packaging provided', 'Maximum size: 8 inches per piece'],
    optional: 'Glazing and firing available at additional charges',
    perfectFor: ['Beginners', 'Date outings and friends', 'Mindful creative experiences', 'Artists needing studio practice'],
  },
  {
    slug: 'terracotta-clay-modelling',
    title: 'Terracotta Clay Modelling',
    summary: 'Create rustic clay art using natural terracotta hand-building techniques.',
    lead: 'Connect with raw, breathable earth—learn traditional pinch, coil, and slab hand-building techniques using natural terracotta clay.',
    category: 'clay',
    accent: 'terracotta',
    mrp: 1000,
    price: 799,
    stock: 3,
    duration: '75-90 Minutes session',
    audience: 'Age 8+ & Adults Beginner Friendly',
    stamp: 'RAW EARTH • TERRACOTTA • FORM • ',
    tags: ['Natural terracotta', 'Coil, slab & pinch', 'Earthy relief art'],
    photos: [
      { local: 'terracotta', caption: 'Hand-built fairy houses, ready to dry', card: 'terracotta-card', cardAlign: [0.1803, -0.0811, 0.6533, 1.0647] },
      { local: 'terracotta-2', caption: 'Little sculptors, proud results' },
      { local: 'terracotta-3', caption: 'Nameplates & lanterns, made by hand' },
      { local: 'terracotta-4', caption: 'A cottage of your own' },
    ],
  },  {
    slug: 'canvas-painting',
    title: 'Canvas Painting',
    summary: 'Learn painting techniques and create your own beautiful acrylic painting.',
    lead: 'Unwind with brush in hand—learn color mixing, layering, and expressive brushwork to paint your own textured acrylic canvas with step-by-step guidance.',
    category: 'painting',
    accent: 'olive',
    mrp: 1000,
    price: 799,
    stock: 4,
    duration: '75-90 Minutes session',
    audience: 'Age 7+ & Adults Beginner Friendly',
    stamp: 'ACRYLIC • CANVAS • BRUSHWORK • ',
    tags: ['Stretched canvas', 'Acrylic techniques', 'Ready to hang'],
    photos: [
      { local: 'canvas', caption: 'Silhouette at sunset, painted in a session', card: 'canvas-card', cardAlign: [0.0, -0.4608, 1.0, 1.6296] },
      { local: 'canvas-2', caption: 'A golden sky, framed by trees' },
      { local: 'canvas-3', caption: 'Moonlit waves with pearl surf' },
      { local: 'canvas-4', caption: 'Two canvases, two moods' },
    ],

  },
  {
    slug: 'texture-painting',
    title: 'Texture Painting',
    summary: 'Sculpt raised, tactile art on canvas with texture paste and a palette knife.',
    lead: 'Build up rich, touchable layers with texture paste and palette knives, then bring them alive with colour—your own 10×12 inch textured canvas to take home.',
    category: 'painting',
    accent: 'ochre',
    mrp: 1200,
    price: 999,
    stock: 4,
    times: ['11:00 am', '1:00 pm', '3:00 pm', '5:00 pm'],
    duration: '2 Hours session',
    audience: 'Age 10+ & Adults Beginner Friendly',
    stamp: 'TEXTURE • PALETTE KNIFE • ',
    tags: ['10×12 inch canvas', 'Texture paste & knives', 'Raised 3D finish'],
    takeHome: ['Your textured canvas, size 10×12 inch'],
    photos: [
      { local: 'texture', caption: 'Raised sunflowers, made in one session', card: 'texture-card', cardAlign: [-0.13, -0.7413, 1.26, 2.0533] },
      { local: 'texture-2', caption: 'Sunflowers with sculpted petals', pos: '50% 100%' },
      { local: 'texture-3', caption: 'Lotus jharokha with mirror mosaic', pos: '50% 100%' },
      { local: 'texture-4', caption: 'Thick palette-knife blooms' },
    ],
  },  {
    slug: 'clay-fridge-magnets',
    title: 'Mini Fridge Magnets',
    summary: 'Create your own adorable handmade clay fridge magnets.',
    lead: 'Sculpt, texture, and paint a set of charming miniature clay fridge magnets—from botanicals and food miniatures to quirky characters.',
    category: 'clay',
    accent: 'ochre',
    mrp: 900,
    price: 699,
    stock: 5,
    duration: '75-90 Minutes session',
    audience: 'Kids & Adults Beginner Friendly',
    stamp: 'HANDMADE • MINIATURE • CLAY • ',
    tags: ['Miniature sculpting', 'Vibrant painting', 'Set of custom magnets'],
    photos: [
      { local: 'magnets', caption: 'Watermelon chopping-board magnet', card: 'magnets-card', cardAlign: [-0.0231, -0.5216, 1.1631, 1.8954] },
      { local: 'magnets-2', caption: 'A bowl of noodles, chopsticks and all' },
      { local: 'magnets-3', caption: 'Dosa on a banana leaf with chutneys' },
      { local: 'magnets-4', caption: 'Tacos on a tiny serving tray' },
    ],

  },
  {
    slug: 'led-moon-lamp',
    title: 'Moon Lamp Workshop',
    summary: 'Design and paint your own glowing artistic decorative moon lamp.',
    lead: 'Craft a tactile cratered moon surface using sculptural texture paste and warm pigments on an illuminated LED globe that glows in your room.',
    category: 'craft',
    accent: 'ochre',
    mrp: 1500,
    price: 1249,
    stock: 3,
    duration: '90 Minutes session',
    audience: 'Age 10+ & Adults Beginner Friendly',
    stamp: 'GLOWING • CRATER • MOON LAMP • ',
    tags: ['Crater texture paste', 'Warm LED globe', 'Magical room decor'],
    photos: [
      { local: 'moon', caption: 'A glowing crater moon, made by hand', card: 'moon-card', cardAlign: [0.0863, -0.1863, 0.8272, 1.3481] },
      { local: 'moon-2', caption: 'Crescent moon with the little prince' },
      { local: 'moon-3', video: 'moon-3', caption: 'Lit up and ready to take home' },
      { local: 'moon-4', caption: 'Two moons, two makers' },
    ],

  },
  {
    slug: 'clay-art-on-ceramic-mug',
    title: 'Clay art on Ceramic Mug',
    summary: 'Design and decorate a simple mug into a unique clay art piece to take home.',
    lead: 'Personalize a classic ceramic mug with 3D sculpted clay relief motifs—flowers, cozy characters, or custom initials—and paint it in your signature palette.',
    category: 'clay',
    accent: 'terracotta',
    mrp: 1000,
    price: 799,
    stock: 4,
    duration: '75-90 Minutes session',
    audience: 'All Ages Beginner Friendly',
    stamp: 'CERAMIC MUG • 3D CLAY RELIEF • ',
    tags: ['3D mug appliqué', 'Custom handle & motif', 'Personalized keepsake'],
    photos: [
      { local: 'mug', video: 'mug', caption: 'Painting raised clay flowers on a mug', card: 'mug-card', cardAlign: [0.1389, -0.3889, 1.0, 1.6296], cardVideo: 'mug-card' },
      { local: 'mug-2', caption: 'Three friends, three personal mugs' },
      { local: 'mug-3', video: 'mug-3', caption: 'Pressing clay petals onto the mug' },
      { local: 'mug-4', caption: 'Proud of her finished mug' },
    ],

  },
  {
    slug: 'starry-night-on-canvas',
    title: 'Starry Night on Canvas',
    summary: 'Paint your own swirling, Van Gogh–inspired starry night on canvas.',
    lead: 'Recreate the swirling night sky with layered impasto brushwork, luminous highlights, and rich blues and golds—guided stroke by stroke.',
    category: 'painting',
    accent: 'olive',
    mrp: 1200,
    price: 999,
    stock: 3,
    duration: '90 Minutes session',
    audience: 'Age 12+ Beginner Friendly',
    stamp: 'STARRY NIGHT • IMPASTO SKY • ',
    tags: ['Swirling impasto sky', 'Luminous highlights', 'Guided masterclass'],
    photos: [
      { wiki: STARRY, caption: 'The Starry Night — Vincent van Gogh, 1889', pos: '50% 50%' },
    ],
  },


  {
    slug: 'paint-tote-bags-coasters-platter-tray',
    title: 'Paint: Tote Bags, Coasters, Platter & Tray',
    summary: 'Paint tote bags, coasters, platters, and trays your way!',
    lead: 'Turn everyday functional pieces into wearable and table-ready art! Choose from heavy cotton tote bags, wooden coasters, or serving platters.',
    category: 'painting',
    accent: 'olive',
    mrp: 1000,
    price: 799,
    stock: 6,
    duration: '75-90 Minutes session',
    audience: 'All Ages Beginner Friendly',
    stamp: 'TOTE • COASTERS • PLATTER • TRAY • ',
    tags: ['Cotton tote bags', 'Wooden coasters & trays', 'Everyday art'],
    photos: [
      { local: 'tote', video: 'tote', caption: 'Painting a moonlit night on a board', card: 'tote-card', cardAlign: [0.0, -0.4568, 1.0, 1.6296], cardVideo: 'tote-card' },
      { local: 'tote-2', caption: 'Three friends in saris, on a platter' },
      { local: 'tote-3', caption: 'Boards painted your way' },
      { local: 'tote-4', caption: 'Sunflowers on a tote bag' },
    ],

  },
  {
    slug: 'kintsugi-workshop',
    title: 'Kintsugi Workshop',
    summary: 'Discover the Japanese art of repairing broken pottery with golden seams.',
    lead: 'Embrace the philosophy of wabi-sabi—mend fractured ceramic vessels using golden lacquer seams to celebrate resilience and imperfection.',
    category: 'craft',
    accent: 'ochre',
    mrp: 1000,
    price: 799,
    stock: 2,
    duration: '90 Minutes session',
    audience: 'Age 12+ Beginner Friendly',
    stamp: 'KINTSUGI • GOLDEN JOINERY • ',
    tags: ['Japanese philosophy', 'Gold joinery', 'Ceramic bowl included'],
    photos: [
      { local: 'kintsugi-3', video: 'kintsugi-3', caption: 'Filling each crack with gold', card: 'kintsugi-card', cardAlign: [0.1087, -0.0629, 0.7826, 1.2766], cardVideo: 'kintsugi-card' },
      { local: 'kintsugi-2', video: 'kintsugi-2', caption: 'Painting golden seams inside the bowl' },
      { local: 'kintsugi', video: 'kintsugi', caption: 'A mended bowl, its cracks traced in gold' },
    ],

  },
  {
    slug: 'resin-jewellery',
    title: 'Resin Jewellery',
    summary: 'Craft stunning resin jewellery with flowers and textures that tell your story.',
    lead: 'Preserve delicate pressed botanicals, gold leaf, and pearlescent pigments inside crystal-clear resin bezels to craft wearable pendants and earrings.',
    category: 'craft',
    accent: 'terracotta',
    mrp: 1000,
    price: 799,
    stock: 4,
    duration: '90 Minutes session',
    audience: 'Age 12+ Beginner Friendly',
    stamp: 'BOTANICAL • RESIN • JEWELLERY • ',
    tags: ['Pressed dried flowers', 'Pendants & earrings', 'Gold foil & pigments'],
    photos: [
      { local: 'resin', caption: 'Pressed daisy jhumkas, set in resin', card: 'resin-card', cardAlign: [0.0, -0.3261, 1.0, 1.6293] },
    ],
  },
];

// Wikimedia only serves standard thumbnail widths.
const WIKI_WIDTHS = [500, 960, 1280];
const wikiWidth = (w: number) => WIKI_WIDTHS.find((x) => x >= w) ?? 1280;

/** Responsive image URL: Unsplash (cropped, WebP/AVIF) or a Wikimedia thumbnail. */
const LOCAL_WIDTHS = [540, 720, 1080];
const localWidth = (w: number) => LOCAL_WIDTHS.find((x) => x >= w) ?? 1080;

export const img = (p: Photo, w: number, h?: number) =>
  p.local
    ? `/media/workshops/${p.local}-${localWidth(w)}.jpg`
    : p.wiki
    ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.wiki}/${wikiWidth(w)}px-${p.wiki.split('/').pop()}`
    : `https://images.unsplash.com/photo-${p.id}?auto=format&fit=crop&q=60&w=${w}${h ? `&h=${h}` : ''}`;

export const srcset = (p: Photo, ratio: number, widths = [360, 540, 720, 960]) =>
  (p.local ? LOCAL_WIDTHS : p.wiki ? WIKI_WIDTHS : widths).map((w) => `${img(p, w, Math.round(w * ratio))} ${w}w`).join(', ');

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
