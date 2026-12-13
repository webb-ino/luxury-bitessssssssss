// Seeds the Firebase Emulator Suite with categories, products and settings/public.
// Uses the Admin SDK against the emulator (bypasses rules, like real server writes).
// Usage: npm run seed-emulator   (emulators must be running)

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { generateKeyPairSync } from 'crypto';
import { categories as CATEGORIES, products as PRODUCTS } from '../lib/seed-products';

// The Firestore emulator accepts any project id and never validates
// credentials, but the Admin SDK requires a parseable certificate —
// so we generate a throwaway RSA key instead of storing one.
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

const app = initializeApp({
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-luxury-bites',
  credential: cert({
    projectId: 'demo-luxury-bites',
    clientEmail: 'seed@demo-luxury-bites.iam.gserviceaccount.com',
    privateKey: pem,
  }),
});
const db = getFirestore(app);

async function seed() {
  for (const category of CATEGORIES) {
    await db.collection('categories').doc(category.id).set({
      name: category.name,
      slug: category.slug,
      sortOrder: category.sortOrder,
    });
  }

  for (const product of PRODUCTS) {
    await db.collection('products').doc(product.id).set({
      slug: product.slug,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      price: product.price,
      images: product.images,
      tags: product.tags,
      allergens: product.allergens,
      stock: product.stock,
      dailyLimit: product.dailyLimit,
      soldOut: product.soldOut,
      hidden: product.hidden,
      sortOrder: product.sortOrder,
    });
  }

  await db.collection('settings').doc('public').set({
    pickupOnly: false,
    deliveryFee: 0,
    timeSlots: [
      '08:00–10:00',
      '10:00–12:00',
      '12:00–14:00',
      '14:00–16:00',
      '16:00–18:00',
      '18:00–20:00',
    ],
  });

  console.log(
    `Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} products, settings/public.`,
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
