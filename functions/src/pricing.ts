// Shared pricing + validation helpers for Cloud Functions.

export type IncomingLine = {
  productId?: unknown;
  qty?: unknown;
};

export type PricedLine = {
  productId: string;
  slug: string;
  name: { en: string; hi: string };
  unitPrice: number;
  qty: number;
  image: string | null;
};

export type PricedOrder = {
  lines: PricedLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export type ProductDoc = {
  slug: string;
  name: { en: string; hi: string };
  price: number;
  image?: string | null;
  hidden?: boolean;
  soldOut?: boolean;
  stock?: number | null;
  dailyLimit?: number | null;
  deliveryOnly?: boolean;
  pickupOnly?: boolean;
};

// Security rule for CORS: fail closed if ALLOWED_ORIGINS is unset.
export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

// Normalize an Indian phone number to E.164, defaulting country to +91.
// Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX (10 digits).
export function normalizePhoneE164(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/[^\d+]/g, '');
  let e164: string;
  if (digits.startsWith('+')) {
    e164 = '+' + digits.slice(1).replace(/\D/g, '');
  } else if (digits.startsWith('91') && digits.length === 12) {
    e164 = '+' + digits;
  } else if (digits.startsWith('0') && digits.length === 11) {
    e164 = '+91' + digits.slice(1);
  } else if (digits.length === 10) {
    e164 = '+91' + digits;
  } else {
    return null;
  }
  if (!/^\+\d{10,15}$/.test(e164)) return null;
  return e164;
}

export function isNonEmptyString(v: unknown, maxLen: number): v is string {
  return typeof v === 'string' && v.trim().length > 0 && v.length <= maxLen;
}

export function isDateTodayOrFuture(dateStr: unknown): boolean {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const today = new Date();
  const istToday = today.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return dateStr >= istToday;
}

export function isTimeSlot(slot: unknown, validSlots: string[]): slot is string {
  return typeof slot === 'string' && validSlots.includes(slot);
}
