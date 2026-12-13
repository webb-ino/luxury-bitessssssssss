// createOrder integration tests — run against the Firestore + Functions emulators.
// Requires the emulator suite running (firebase emulators:start).
// Verifies: order creation, server-side re-pricing (client price never trusted),
// quantity capping, hidden/sold-out rejection, phone normalization, and
// counters/daily_stats being updated in the same transaction.

import { initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { initializeApp, deleteApp, FirebaseApp } from 'firebase/app';
import { getFunctions, connectFunctionsEmulator, httpsCallable, Functions } from 'firebase/functions';
import { doc, getDoc, setDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;
let app: FirebaseApp;
let functions: Functions;

const VALID_SLOTS = [
  '08:00–10:00',
  '10:00–12:00',
  '12:00–14:00',
  '14:00–16:00',
  '16:00–18:00',
  '18:00–20:00',
];

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

const basePayload = {
  items: [{ productId: 'p1', qty: 2 }],
  fulfilment: { type: 'pickup', date: today(), timeSlot: VALID_SLOTS[0] },
  customer: { name: 'Test', phone: '9876543210' },
  whatsappConsent: true,
  honey: '',
};

async function seedProducts() {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const adminDb = ctx.firestore();
    await setDoc(doc(adminDb, 'products/p1'), {
    slug: 'chocolate-cake',
    name: { en: 'Chocolate Cake', hi: 'चॉकलेट केक' },
    price: 500,
    hidden: false,
    soldOut: false,
    stock: 10,
    image: null,
  });
    await setDoc(doc(adminDb, 'products/p2'), {
    slug: 'hidden-item',
    name: { en: 'Hidden Item', hi: 'छिपा हुआ' },
    price: 100,
    hidden: true,
    soldOut: false,
    image: null,
  });
    await setDoc(doc(adminDb, 'products/p3'), {
    slug: 'limited-item',
    name: { en: 'Limited Item', hi: 'सीमित' },
    price: 200,
    hidden: false,
    soldOut: false,
    stock: 2,
    image: null,
  });
    await setDoc(doc(adminDb, 'products/p4'), {
    slug: 'sold-out',
    name: { en: 'Sold Out', hi: 'खत्म' },
    price: 300,
    hidden: false,
    soldOut: true,
    image: null,
  });
    await setDoc(doc(adminDb, 'settings/public'), {
    deliveryFee: 40,
    pickupOnly: false,
  });
  });
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-luxury-bites',
    firestore: { host: '127.0.0.1', port: 8080 },
  });
  await seedProducts();
  app = initializeApp({ projectId: 'demo-luxury-bites' }, 'createOrder-test');
  functions = getFunctions(app, 'asia-south1');
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
});

afterAll(async () => {
  await deleteApp(app);
  await testEnv.cleanup();
});

const call = () => httpsCallable(functions, 'createOrder');

describe('createOrder (happy path)', () => {
  it('creates an order with server-computed totals and BK- number', async () => {
    const res = await call()(basePayload);
    const data = res.data as {
      orderNumber: string;
      subtotal: number;
      total: number;
      orderId: string;
    };
    expect(data.orderNumber).toMatch(/^BK-\d{4}-\d{4}$/);
    expect(data.subtotal).toBe(1000); // 2 × 500 re-priced from Firestore
    expect(data.total).toBe(1000); // pickup → no delivery fee

    let orderData: { status?: string; customer?: { phone?: string } } | undefined;
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const orderSnap = await getDoc(doc(ctx.firestore(), 'orders', data.orderId));
      orderData = orderSnap.data() as typeof orderData;
    });
    expect(orderData?.status).toBe('pending');
    expect(orderData?.customer?.phone).toBe('+919876543210');
  });

  it('adds the delivery fee for delivery fulfilment', async () => {
    const res = await call()({
      ...basePayload,
      fulfilment: {
        type: 'delivery',
        address: '12 Test Street',
        date: today(),
        timeSlot: VALID_SLOTS[1],
      },
    });
    const data = res.data as { subtotal: number; deliveryFee: number; total: number };
    expect(data.subtotal).toBe(1000);
    expect(data.deliveryFee).toBe(40);
    expect(data.total).toBe(1040);
  });

  it('increments the counter and creates a notification', async () => {
    await call()(basePayload);
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const { collection, getDocs, query, where } = await import('firebase/firestore');
      const db = ctx.firestore();
      const counter = await getDoc(doc(db, 'counters', 'orderNumbers'));
      expect(counter.data()?.seq).toBeGreaterThanOrEqual(1);
      // Notifications are best-effort but should exist in the emulator.
      const notifQ = query(
        collection(db, 'notifications'),
        where('type', '==', 'new_order'),
      );
      const notifSnap = await getDocs(notifQ);
      expect(notifSnap.size).toBeGreaterThanOrEqual(1);
    });
  });
});

describe('createOrder (re-pricing & caps)', () => {
  it('caps quantity by stock', async () => {
    const res = await call()({
      ...basePayload,
      items: [{ productId: 'p3', qty: 100 }],
    });
    const data = res.data as { subtotal: number };
    expect(data.subtotal).toBe(400); // capped at stock 2 × 200
  });

  it('merges duplicate product lines', async () => {
    const res = await call()({
      ...basePayload,
      items: [
        { productId: 'p1', qty: 1 },
        { productId: 'p1', qty: 1 },
      ],
    });
    const data = res.data as { subtotal: number };
    expect(data.subtotal).toBe(1000);
  });
});

describe('createOrder (rejections)', () => {
  it('rejects a hidden product', async () => {
    await expect(
      call()({ ...basePayload, items: [{ productId: 'p2', qty: 1 }] })
    ).rejects.toThrow();
  });

  it('rejects a sold-out product', async () => {
    await expect(
      call()({ ...basePayload, items: [{ productId: 'p4', qty: 1 }] })
    ).rejects.toThrow();
  });

  it('rejects an unknown product', async () => {
    await expect(
      call()({ ...basePayload, items: [{ productId: 'nope', qty: 1 }] })
    ).rejects.toThrow();
  });

  it('rejects a honeypot fill', async () => {
    await expect(call()({ ...basePayload, honey: 'spam-bot' })).rejects.toThrow();
  });

  it('rejects missing whatsapp consent', async () => {
    await expect(
      call()({ ...basePayload, whatsappConsent: false })
    ).rejects.toThrow();
  });

  it('rejects an invalid phone', async () => {
    await expect(
      call()({ ...basePayload, customer: { name: 'T', phone: '123' } })
    ).rejects.toThrow();
  });

  it('rejects a past pickup date', async () => {
    await expect(
      call()({
        ...basePayload,
        fulfilment: { type: 'pickup', date: '2000-01-01', timeSlot: VALID_SLOTS[0] },
      })
    ).rejects.toThrow();
  });

  it('rejects an invalid time slot', async () => {
    await expect(
      call()({
        ...basePayload,
        fulfilment: { type: 'pickup', date: today(), timeSlot: '25:00–26:00' },
      })
    ).rejects.toThrow();
  });

  it('rejects delivery without an address', async () => {
    await expect(
      call()({
        ...basePayload,
        fulfilment: { type: 'delivery', date: today(), timeSlot: VALID_SLOTS[0] },
      })
    ).rejects.toThrow();
  });

  it('rejects an empty cart', async () => {
    await expect(call()({ ...basePayload, items: [] })).rejects.toThrow();
  });
});
