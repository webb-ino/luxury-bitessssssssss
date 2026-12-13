// Local seed data for M2. M3 will replace with Firestore.
import type { Product, Category } from './types';

export const categories: Category[] = [
  { id: 'breads', name: { en: 'Breads', hi: 'à¤¬à¥à¤°à¥‡à¤¡' }, slug: 'breads', sortOrder: 1 },
  { id: 'pastries', name: { en: 'Pastries', hi: 'à¤ªà¥‡à¤¸à¥à¤Ÿà¥à¤°à¥€' }, slug: 'pastries', sortOrder: 2 },
  { id: 'cakes', name: { en: 'Cakes', hi: 'à¤•à¥‡à¤•' }, slug: 'cakes', sortOrder: 3 },
  { id: 'cookies', name: { en: 'Cookies', hi: 'à¤•à¥à¤•à¥€à¤œà¤¼' }, slug: 'cookies', sortOrder: 4 },
];

export const products: Product[] = [
  // Breads
  {
    id: 'p1',
    slug: 'sourdough-boule',
    name: { en: 'Sourdough Boule', hi: 'à¤¸à¥‹à¤°à¤¡à¥‹ à¤¬à¥‚à¤²' },
    description: {
      en: 'Classic country loaf with a crackling crust and open, tangy crumb. Fermented 18 hours.',
      hi: 'à¤•à¥à¤²à¤¾à¤¸à¤¿à¤• à¤•à¤‚à¤Ÿà¥à¤°à¥€ à¤²à¥‹à¤«à¤¼, à¤•à¥à¤°à¤•à¥à¤°à¥€ à¤•à¥à¤°à¤¸à¥à¤Ÿ à¤”à¤° à¤–à¥à¤²à¥€, à¤¤à¥€à¤–à¥€ à¤•à¥à¤°à¤®à¥à¤¬ à¤•à¥‡ à¤¸à¤¾à¤¥à¥¤ 18 à¤˜à¤‚à¤Ÿà¥‡ à¤«à¤°à¥à¤®à¥‡à¤‚à¤Ÿà¥‡à¤¡à¥¤',
    },
    categoryId: 'breads',
    price: 280,
    images: ['/images/products/sourdough-boule-1.svg', '/images/products/sourdough-boule-2.svg'],
    tags: [{ en: 'Vegan', hi: 'à¤µà¥€à¤—à¤¨' }],
    allergens: ['gluten'],
    stock: 20,
    dailyLimit: 15,
    soldOut: false,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: 'p2',
    slug: 'multigrain-loaf',
    name: { en: 'Multigrain Loaf', hi: 'à¤®à¤²à¥à¤Ÿà¥€à¤—à¥à¤°à¥‡à¤¨ à¤²à¥‹à¤«à¤¼' },
    description: {
      en: 'Hearty mix of wheat, rye, oats, flax, and sunflower seeds. Dense and nutty.',
      hi: 'à¤—à¥‡à¤¹à¥‚à¤‚, à¤°à¤¾à¤ˆ, à¤“à¤Ÿà¥à¤¸, à¤…à¤²à¤¸à¥€ à¤”à¤° à¤¸à¥‚à¤°à¤œà¤®à¥à¤–à¥€ à¤¬à¥€à¤œà¥‹à¤‚ à¤•à¤¾ à¤¹à¤¾à¤°à¥à¤¦à¤¿à¤• à¤®à¤¿à¤¶à¥à¤°à¤£à¥¤ à¤˜à¤¨à¤¾ à¤”à¤° à¤¨à¤Ÿà¥€à¥¤',
    },
    categoryId: 'breads',
    price: 320,
    images: ['/images/products/multigrain-loaf-1.svg'],
    tags: [{ en: 'Vegan', hi: 'à¤µà¥€à¤—à¤¨' }],
    allergens: ['gluten', 'seeds'],
    stock: 15,
    dailyLimit: 10,
    soldOut: false,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: 'p3',
    slug: 'brioche-loaf',
    name: { en: 'Brioche Loaf', hi: 'à¤¬à¥à¤°à¤¿à¤¯à¥‹à¤¶ à¤²à¥‹à¤«à¤¼' },
    description: {
      en: 'Rich, buttery, feather-light crumb. Perfect for French toast or simply toasted with jam.',
      hi: 'à¤¸à¤®à¥ƒà¤¦à¥à¤§, à¤®à¤•à¥à¤–à¤¨à¤¯à¥à¤•à¥à¤¤, à¤ªà¤‚à¤– à¤œà¥ˆà¤¸à¥€ à¤¹à¤²à¥à¤•à¥€ à¤•à¥à¤°à¤®à¥à¤¬à¥¤ à¤«à¥à¤°à¥‡à¤‚à¤š à¤Ÿà¥‹à¤¸à¥à¤Ÿ à¤¯à¤¾ à¤œà¥ˆà¤® à¤•à¥‡ à¤¸à¤¾à¤¥ à¤Ÿà¥‹à¤¸à¥à¤Ÿ à¤•à¥‡ à¤²à¤¿à¤ à¤¬à¤¿à¤²à¥à¤•à¥à¤² à¤¸à¤¹à¥€à¥¤',
    },
    categoryId: 'breads',
    price: 300,
    images: ['/images/products/brioche-loaf-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg'],
    stock: 12,
    dailyLimit: 8,
    soldOut: false,
    hidden: false,
    sortOrder: 3,
  },

  // Pastries
  {
    id: 'p4',
    slug: 'almond-croissant',
    name: { en: 'Almond Croissant', hi: 'à¤¬à¤¾à¤¦à¤¾à¤® à¤•à¥à¤°à¥‹à¤‡à¤¸à¥ˆà¤‚à¤Ÿ' },
    description: {
      en: 'Twice-baked croissant filled with almond frangipane and topped with toasted almonds.',
      hi: 'à¤¦à¥‹ à¤¬à¤¾à¤° à¤¬à¥‡à¤• à¤•à¤¿à¤¯à¤¾ à¤—à¤¯à¤¾ à¤•à¥à¤°à¥‹à¤‡à¤¸à¥ˆà¤‚à¤Ÿ, à¤¬à¤¾à¤¦à¤¾à¤® à¤«à¥à¤°à¥ˆà¤‚à¤—à¤¿à¤ªà¥‡à¤¨ à¤¸à¥‡ à¤­à¤°à¤¾ à¤”à¤° à¤Ÿà¥‹à¤¸à¥à¤Ÿà¥‡à¤¡ à¤¬à¤¾à¤¦à¤¾à¤® à¤¸à¥‡ à¤¸à¤œà¤¾à¥¤',
    },
    categoryId: 'pastries',
    price: 180,
    images: ['/images/products/almond-croissant-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg', 'nuts'],
    stock: 24,
    dailyLimit: 20,
    soldOut: false,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: 'p5',
    slug: 'pain-au-chocolat',
    name: { en: 'Pain au Chocolat', hi: 'à¤ªà¥‡à¤¨ à¤” à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ' },
    description: {
      en: 'Flaky laminated dough with two bars of dark chocolate. A morning ritual.',
      hi: 'à¤ªà¤¤à¤²à¥€ à¤²à¥‡à¤®à¤¿à¤¨à¥‡à¤Ÿà¥‡à¤¡ à¤¡à¥‰ à¤¦à¥‹ à¤¡à¤¾à¤°à¥à¤• à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤¬à¤¾à¤° à¤•à¥‡ à¤¸à¤¾à¤¥à¥¤ à¤à¤• à¤¸à¥à¤¬à¤¹ à¤•à¥€ à¤°à¤¸à¥à¤®à¥¤',
    },
    categoryId: 'pastries',
    price: 160,
    images: ['/images/products/pain-au-chocolat-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg'],
    stock: 30,
    dailyLimit: 25,
    soldOut: false,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: 'p6',
    slug: 'cinnamon-swirl',
    name: { en: 'Cinnamon Swirl', hi: 'à¤¦à¤¾à¤²à¤šà¥€à¤¨à¥€ à¤¸à¥à¤µà¤¿à¤°à¥à¤²' },
    description: {
      en: 'Soft brioche swirled with cinnamon-brown sugar butter, cream cheese glaze.',
      hi: 'à¤¨à¤°à¤® à¤¬à¥à¤°à¤¿à¤¯à¥‹à¤¶ à¤¦à¤¾à¤²à¤šà¥€à¤¨à¥€-à¤¬à¥à¤°à¤¾à¤‰à¤¨ à¤¶à¥à¤—à¤° à¤¬à¤Ÿà¤° à¤”à¤° à¤•à¥à¤°à¥€à¤® à¤šà¥€à¤œà¤¼ à¤—à¥à¤²à¥‡à¤œà¤¼ à¤•à¥‡ à¤¸à¤¾à¤¥à¥¤',
    },
    categoryId: 'pastries',
    price: 170,
    images: ['/images/products/cinnamon-swirl-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg'],
    stock: 18,
    dailyLimit: 15,
    soldOut: false,
    hidden: false,
    sortOrder: 3,
  },

  // Cakes
  {
    id: 'p7',
    slug: 'dark-chocolate-torte',
    name: { en: 'Dark Chocolate Torte', hi: 'à¤¡à¤¾à¤°à¥à¤• à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤Ÿà¥‹à¤°à¥à¤Ÿ' },
    description: {
      en: 'Flourless, fudgy, intense 70% cacao. Served with whipped cream and berries.',
      hi: 'à¤¬à¤¿à¤¨à¤¾ à¤®à¥ˆà¤¦à¤¾ à¤•à¤¾, à¤«à¤œà¥€, à¤¤à¥€à¤µà¥à¤° 70% à¤•à¥‹à¤•à¥‹à¥¤ à¤µà¥à¤¹à¤¿à¤ªà¥à¤¡ à¤•à¥à¤°à¥€à¤® à¤”à¤° à¤¬à¥‡à¤°à¥€à¤œ à¤•à¥‡ à¤¸à¤¾à¤¥ à¤ªà¤°à¥‹à¤¸à¤¾ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆà¥¤',
    },
    categoryId: 'cakes',
    price: 450,
    images: ['/images/products/dark-chocolate-torte-1.svg'],
    tags: [{ en: 'Gluten-free', hi: 'à¤—à¥à¤²à¥‚à¤Ÿà¥‡à¤¨-à¤«à¥à¤°à¥€' }, { en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['dairy', 'egg'],
    stock: 8,
    dailyLimit: 6,
    soldOut: false,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: 'p8',
    slug: 'lemon-elderflower',
    name: { en: 'Lemon Elderflower Cake', hi: 'à¤¨à¥€à¤‚à¤¬à¥‚ à¤à¤²à¥à¤¡à¤°à¤«à¥à¤²à¤¾à¤µà¤° à¤•à¥‡à¤•' },
    description: {
      en: 'Light sponge, lemon curd, elderflower syrup, vanilla mascarpone frosting.',
      hi: 'à¤¹à¤²à¥à¤•à¤¾ à¤¸à¥à¤ªà¤‚à¤œ, à¤¨à¥€à¤‚à¤¬à¥‚ à¤•à¤°à¥à¤¡, à¤à¤²à¥à¤¡à¤°à¤«à¥à¤²à¤¾à¤µà¤° à¤¸à¤¿à¤°à¤ª, à¤µà¥ˆà¤¨à¤¿à¤²à¤¾ à¤®à¤¸à¥à¤•à¤¾à¤°à¤ªà¥‹à¤¨ à¤«à¥à¤°à¥‰à¤¸à¥à¤Ÿà¤¿à¤‚à¤—à¥¤',
    },
    categoryId: 'cakes',
    price: 420,
    images: ['/images/products/lemon-elderflower-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg'],
    stock: 10,
    dailyLimit: 8,
    soldOut: false,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: 'p9',
    slug: 'carrot-walnut',
    name: { en: 'Carrot Walnut Cake', hi: 'à¤—à¤¾à¤œà¤° à¤…à¤–à¤°à¥‹à¤Ÿ à¤•à¥‡à¤•' },
    description: {
      en: 'Spiced carrot cake, toasted walnuts, cream cheese frosting, candied carrot curls.',
      hi: 'à¤®à¤¸à¤¾à¤²à¥‡à¤¦à¤¾à¤° à¤—à¤¾à¤œà¤° à¤•à¥‡à¤•, à¤­à¥à¤¨à¥‡ à¤…à¤–à¤°à¥‹à¤Ÿ, à¤•à¥à¤°à¥€à¤® à¤šà¥€à¤œà¤¼ à¤«à¥à¤°à¥‰à¤¸à¥à¤Ÿà¤¿à¤‚à¤—, à¤•à¥ˆà¤‚à¤¡à¤¿à¤¡ à¤—à¤¾à¤œà¤° à¤•à¤°à¥à¤²à¥¤',
    },
    categoryId: 'cakes',
    price: 400,
    images: ['/images/products/carrot-walnut-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg', 'nuts'],
    stock: 12,
    dailyLimit: 10,
    soldOut: false,
    hidden: false,
    sortOrder: 3,
  },

  // Cookies
  {
    id: 'p10',
    slug: 'chunky-chocolate-chip',
    name: { en: 'Chunky Chocolate Chip', hi: 'à¤šà¤‚à¤•à¥€ à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤šà¤¿à¤ª' },
    description: {
      en: 'Crisp edges, gooey center, pools of 70% dark chocolate. Warm from the oven.',
      hi: 'à¤•à¥à¤°à¤•à¥à¤°à¥‡ à¤•à¤¿à¤¨à¤¾à¤°à¥‡, à¤—à¥‚à¤ˆ à¤¸à¥‡à¤‚à¤Ÿà¤°, 70% à¤¡à¤¾à¤°à¥à¤• à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤•à¥‡ à¤ªà¥‚à¤²à¥¤ à¤“à¤µà¤¨ à¤¸à¥‡ à¤—à¤°à¤®à¥¤',
    },
    categoryId: 'cookies',
    price: 90,
    images: ['/images/products/chunky-chocolate-chip-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg'],
    stock: 50,
    dailyLimit: 40,
    soldOut: false,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: 'p11',
    slug: 'oatmeal-raisin',
    name: { en: 'Oatmeal Raisin', hi: 'à¤“à¤Ÿà¤®à¥€à¤² à¤•à¤¿à¤¶à¤®à¤¿à¤¶' },
    description: {
      en: 'Chewy oats, plump raisins, hint of cinnamon. The kind your grandmother made.',
      hi: 'à¤šà¤¬à¤¾à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤“à¤Ÿà¥à¤¸, à¤­à¤°à¥€ à¤¹à¥à¤ˆ à¤•à¤¿à¤¶à¤®à¤¿à¤¶, à¤¦à¤¾à¤²à¤šà¥€à¤¨à¥€ à¤•à¤¾ à¤¸à¥à¤ªà¤°à¥à¤¶à¥¤ à¤¦à¤¾à¤¦à¥€ à¤®à¤¾à¤‚ à¤œà¥ˆà¤¸à¤¾à¥¤',
    },
    categoryId: 'cookies',
    price: 85,
    images: ['/images/products/oatmeal-raisin-1.svg'],
    tags: [{ en: 'Vegan', hi: 'à¤µà¥€à¤—à¤¨' }],
    allergens: ['gluten'],
    stock: 40,
    dailyLimit: 30,
    soldOut: false,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: 'p12',
    slug: 'white-choc-macadamia',
    name: { en: 'White Chocolate Macadamia', hi: 'à¤µà¥à¤¹à¤¾à¤‡à¤Ÿ à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤®à¥ˆà¤•à¤¾à¤¡à¤¾à¤®à¤¿à¤¯à¤¾' },
    description: {
      en: 'Buttery cookie, sweet white chocolate chunks, buttery macadamia nuts.',
      hi: 'à¤®à¤•à¥à¤–à¤¨à¤¯à¥à¤•à¥à¤¤ à¤•à¥à¤•à¥€, à¤®à¥€à¤ à¥‡ à¤µà¥à¤¹à¤¾à¤‡à¤Ÿ à¤šà¥‰à¤•à¤²à¥‡à¤Ÿ à¤šà¤‚à¤•à¥à¤¸, à¤®à¤•à¥à¤–à¤¨à¤¯à¥à¤•à¥à¤¤ à¤®à¥ˆà¤•à¤¾à¤¡à¤¾à¤®à¤¿à¤¯à¤¾ à¤¨à¤Ÿà¥à¤¸à¥¤',
    },
    categoryId: 'cookies',
    price: 95,
    images: ['/images/products/white-choc-macadamia-1.svg'],
    tags: [{ en: 'Vegetarian', hi: 'à¤¶à¤¾à¤•à¤¾à¤¹à¤¾à¤°à¥€' }],
    allergens: ['gluten', 'dairy', 'egg', 'nuts'],
    stock: 35,
    dailyLimit: 25,
    soldOut: false,
    hidden: false,
    sortOrder: 3,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categoryId: string): Product[] {
  return products.filter((p) => p.categoryId === categoryId && !p.hidden);
}

export function getAllProducts(): Product[] {
  return products.filter((p) => !p.hidden);
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
