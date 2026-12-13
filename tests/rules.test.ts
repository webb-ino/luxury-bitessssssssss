// Firestore security rules tests — run against the Firestore emulator.
// Requires the emulator suite running (firebase emulators:start).
// These verify the deny-by-default posture: visitors can only read visible
// products/categories/public settings; orders and everything else are locked.

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { setDoc, doc, getDoc, collection, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-luxury-bites',
    firestore: { host: '127.0.0.1', port: 8080 },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

const visitorDb = () => testEnv.unauthenticatedContext().firestore();
const adminDb = () =>
  testEnv.authenticatedContext('admin-1', { admin: true }).firestore();
const customerDb = () =>
  testEnv.authenticatedContext('customer-1', {}).firestore();

describe('visitor (unauthenticated) reads', () => {
  it('can read a visible product', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'products/p1'), { hidden: false, name: 'Cake' });
    });
    await assertSucceeds(getDoc(doc(visitorDb(), 'products/p1')));
  });

  it('cannot read a hidden product', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'products/p2'), { hidden: true, name: 'Secret' });
    });
    await assertFails(getDoc(doc(visitorDb(), 'products/p2')));
  });

  it('can read categories and settings/public', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const adminDb = ctx.firestore();
      await setDoc(doc(adminDb, 'categories/c1'), { name: 'Cakes' });
      await setDoc(doc(adminDb, 'settings/public'), { deliveryFee: 0 });
    });
    await assertSucceeds(getDoc(doc(visitorDb(), 'categories/c1')));
    await assertSucceeds(getDoc(doc(visitorDb(), 'settings/public')));
  });

  it('cannot read settings documents other than public', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'settings/private'), { secret: true });
    });
    await assertFails(getDoc(doc(visitorDb(), 'settings/private')));
  });
});

describe('client writes are denied', () => {
  it('cannot write orders directly', async () => {
    await assertFails(
      addDoc(collection(visitorDb(), 'orders'), { total: 1 })
    );
  });

  it('cannot write products, categories, or settings', async () => {
    await assertFails(setDoc(doc(visitorDb(), 'products/hack'), { price: 0 }));
    await assertFails(setDoc(doc(visitorDb(), 'categories/hack'), { name: 'x' }));
    await assertFails(setDoc(doc(visitorDb(), 'settings/public'), { deliveryFee: 0 }));
  });

  it('cannot write customers, notifications, daily_stats, or counters', async () => {
    await assertFails(setDoc(doc(visitorDb(), 'customers/c'), { name: 'x' }));
    await assertFails(setDoc(doc(visitorDb(), 'notifications/n'), { read: true }));
    await assertFails(setDoc(doc(visitorDb(), 'daily_stats/2026-12-13'), { revenue: 999 }));
    await assertFails(setDoc(doc(visitorDb(), 'counters/orderNumbers'), { seq: 999 }));
  });

  it('cannot update or delete products', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'products/p1'), { price: 100 });
    });
    await assertFails(updateDoc(doc(visitorDb(), 'products/p1'), { price: 0 }));
    await assertFails(deleteDoc(doc(visitorDb(), 'products/p1')));
  });
});

describe('authenticated non-admin is still denied', () => {
  it('cannot write orders or products', async () => {
    await assertFails(addDoc(collection(customerDb(), 'orders'), { total: 1 }));
    await assertFails(setDoc(doc(customerDb(), 'products/hack'), { price: 0 }));
    await assertFails(getDoc(doc(customerDb(), 'orders/o1')));
  });
});

describe('enquiry creation is allowed for visitors', () => {
  it('can create a well-formed enquiry', async () => {
    await assertSucceeds(
      addDoc(collection(visitorDb(), 'enquiries'), {
        name: 'Guest',
        phone: '+919876543210',
        occasion: 'birthday',
        message: 'Hello',
        honey: '',
      })
    );
  });

  it('cannot create an enquiry with unexpected fields', async () => {
    await assertFails(
      addDoc(collection(visitorDb(), 'enquiries'), {
        name: 'Guest',
        phone: '+919876543210',
        admin: true,
      })
    );
  });

  it('cannot update or delete enquiries', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'enquiries/e1'), { name: 'x' });
    });
    await assertFails(updateDoc(doc(visitorDb(), 'enquiries/e1'), { name: 'y' }));
    await assertFails(deleteDoc(doc(visitorDb(), 'enquiries/e1')));
  });
});

describe('admin claim unlocks everything', () => {
  it('can write products and orders', async () => {
    await assertSucceeds(
      setDoc(doc(adminDb(), 'products/admin-p'), { price: 10, hidden: false })
    );
    await assertSucceeds(
      addDoc(collection(adminDb(), 'orders'), { total: 100 })
    );
  });

  it('can update and delete enquiries', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'enquiries/e1'), { name: 'x' });
    });
    await assertSucceeds(updateDoc(doc(adminDb(), 'enquiries/e1'), { status: 'done' }));
    await assertSucceeds(deleteDoc(doc(adminDb(), 'enquiries/e1')));
  });

  it('can write daily_stats and counters', async () => {
    await assertSucceeds(
      setDoc(doc(adminDb(), 'daily_stats/2026-12-13'), { orders: 1, revenue: 100 })
    );
    await assertSucceeds(setDoc(doc(adminDb(), 'counters/orderNumbers'), { seq: 1 }));
  });
});
