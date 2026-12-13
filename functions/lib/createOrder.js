"use strict";
// createOrder — the ONLY way a client can place an order.
// Re-prices every line from Firestore, recalculates totals server-side,
// assigns BK-YYYY-NNNN via a transaction on counters/orderNumbers,
// and updates daily_stats in the same transaction. Never trusts client prices.
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = void 0;
const https_1 = require("firebase-functions/v2/https");
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const pricing_1 = require("./pricing");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
// Keep in sync with settings/public.timeSlots (seeded by scripts/seed-emulator.ts).
const VALID_TIME_SLOTS = [
    '08:00–10:00',
    '10:00–12:00',
    '12:00–14:00',
    '14:00–16:00',
    '16:00–18:00',
    '18:00–20:00',
];
const DEFAULT_DELIVERY_FEE = 0;
const MAX_LINE_QTY = 999;
const MAX_LINES = 50;
exports.createOrder = (0, https_1.onCall)({ region: 'asia-south1' }, async (request) => {
    const data = request.data ?? {};
    // Honeypot: bots fill hidden fields. Silently reject.
    if ((0, pricing_1.isNonEmptyString)(data.honey, 200)) {
        throw new https_1.HttpsError('invalid-argument', 'Invalid request.');
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'Cart is empty.');
    }
    if (data.items.length > MAX_LINES) {
        throw new https_1.HttpsError('invalid-argument', 'Too many items.');
    }
    // --- Customer ---
    const customer = data.customer ?? {};
    if (!(0, pricing_1.isNonEmptyString)(customer.name, 120)) {
        throw new https_1.HttpsError('invalid-argument', 'Name is required.');
    }
    const phone = (0, pricing_1.normalizePhoneE164)(customer.phone);
    if (!phone) {
        throw new https_1.HttpsError('invalid-argument', 'A valid phone number is required.');
    }
    const email = typeof customer.email === 'string' && customer.email.length <= 200
        ? customer.email.trim() || undefined
        : undefined;
    // --- Consent (required by policy) ---
    if (data.whatsappConsent !== true) {
        throw new https_1.HttpsError('invalid-argument', 'WhatsApp consent is required.');
    }
    // --- Fulfilment ---
    const fulfilment = data.fulfilment ?? {};
    const type = fulfilment.type === 'delivery' ? 'delivery' : fulfilment.type === 'pickup' ? 'pickup' : null;
    if (!type) {
        throw new https_1.HttpsError('invalid-argument', 'Choose pickup or delivery.');
    }
    if (!(0, pricing_1.isDateTodayOrFuture)(fulfilment.date)) {
        throw new https_1.HttpsError('invalid-argument', 'Pick a valid date.');
    }
    if (!(0, pricing_1.isTimeSlot)(fulfilment.timeSlot, VALID_TIME_SLOTS)) {
        throw new https_1.HttpsError('invalid-argument', 'Choose a valid time slot.');
    }
    const address = type === 'delivery'
        ? (0, pricing_1.isNonEmptyString)(fulfilment.address, 500)
            ? fulfilment.address.trim()
            : null
        : undefined;
    if (address === null) {
        throw new https_1.HttpsError('invalid-argument', 'Delivery address is required.');
    }
    const notes = (0, pricing_1.isNonEmptyString)(data.notes, 500) ? data.notes.trim() : undefined;
    // --- Load shop settings + re-price lines from Firestore ---
    const settingsSnap = await db.collection('settings').doc('public').get();
    const settings = settingsSnap.exists ? settingsSnap.data() ?? {} : {};
    const deliveryFee = typeof settings.deliveryFee === 'number' ? settings.deliveryFee : DEFAULT_DELIVERY_FEE;
    const pickupOnly = settings.pickupOnly === true;
    if (type === 'delivery' && pickupOnly) {
        throw new https_1.HttpsError('failed-precondition', 'Delivery is currently unavailable.');
    }
    const incoming = data.items;
    const pricedLines = await repriceLines(incoming);
    const subtotal = pricedLines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
    const total = subtotal + (type === 'delivery' ? deliveryFee : 0);
    // --- Transaction: order number + daily stats + order doc ---
    const istDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const orderRef = db.collection('orders').doc();
    const counterRef = db.collection('counters').doc('orderNumbers');
    const statsRef = db.collection('daily_stats').doc(istDate);
    let orderNumber = ''; // set inside the transaction
    const orderPayload = {
        status: 'pending',
        items: pricedLines,
        fulfilment: {
            type,
            address: address ?? null,
            date: fulfilment.date,
            timeSlot: fulfilment.timeSlot,
        },
        customer: { name: customer.name.trim(), phone, email: email ?? null },
        notes: notes ?? null,
        whatsappConsent: true,
        subtotal,
        deliveryFee: type === 'delivery' ? deliveryFee : 0,
        total,
        whatsapp_sent_manually: false,
        createdAt: firestore_1.FieldValue.serverTimestamp(),
    };
    await db.runTransaction(async (tx) => {
        const counterSnap = await tx.get(counterRef);
        const current = counterSnap.exists ? counterSnap.data()?.seq ?? 0 : 0;
        const next = current + 1;
        const year = new Date().getFullYear();
        orderNumber = `BK-${year}-${String(next).padStart(4, '0')}`;
        tx.set(counterRef, { seq: next, year }, { merge: true });
        tx.set(statsRef, {
            date: istDate,
            orders: firestore_1.FieldValue.increment(1),
            revenue: firestore_1.FieldValue.increment(total),
        }, { merge: true });
        tx.set(orderRef, { ...orderPayload, orderNumber });
    });
    // --- Owner notification (best-effort; do not fail the order) ---
    try {
        await db.collection('notifications').add({
            type: 'new_order',
            orderId: orderRef.id,
            orderNumber,
            read: false,
            createdAt: firestore_1.FieldValue.serverTimestamp(),
        });
    }
    catch (err) {
        console.error('notification write failed', err);
    }
    return {
        orderId: orderRef.id,
        orderNumber,
        subtotal,
        deliveryFee: orderPayload.deliveryFee,
        total,
    };
});
// Re-price every line from Firestore. Duplicates of the same productId are
// merged; each product's qty is capped by stock/dailyLimit.
async function repriceLines(incoming) {
    const qtyById = new Map();
    for (const line of incoming) {
        if (typeof line?.productId !== 'string' || !line.productId) {
            throw new https_1.HttpsError('invalid-argument', 'Invalid item.');
        }
        const qty = typeof line.qty === 'number' ? Math.floor(line.qty) : NaN;
        if (!Number.isFinite(qty) || qty < 1 || qty > MAX_LINE_QTY) {
            throw new https_1.HttpsError('invalid-argument', 'Invalid quantity.');
        }
        qtyById.set(line.productId, (qtyById.get(line.productId) ?? 0) + qty);
    }
    const uniqueIds = [...qtyById.keys()];
    const productDocs = new Map();
    for (let i = 0; i < uniqueIds.length; i += 10) {
        const chunk = uniqueIds.slice(i, i + 10);
        const snaps = await db.getAll(...chunk.map((id) => db.collection('products').doc(id)));
        snaps.forEach((s) => productDocs.set(s.id, s));
    }
    const lines = [];
    for (const [productId, qty] of qtyById) {
        const snap = productDocs.get(productId);
        if (!snap?.exists) {
            throw new https_1.HttpsError('failed-precondition', 'An item is no longer available.');
        }
        const p = snap.data();
        if (p.hidden === true || p.soldOut === true) {
            throw new https_1.HttpsError('failed-precondition', 'An item is sold out.');
        }
        const cap = p.stock ?? p.dailyLimit ?? MAX_LINE_QTY;
        const finalQty = typeof cap === 'number' && qty > cap ? cap : qty;
        if (typeof p.price !== 'number' || p.price < 0) {
            throw new https_1.HttpsError('internal', 'Bad product data.');
        }
        lines.push({
            productId,
            slug: p.slug,
            name: p.name,
            unitPrice: p.price,
            qty: finalQty,
            image: p.image ?? null,
        });
    }
    return lines;
}
