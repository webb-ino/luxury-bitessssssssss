// WhatsApp message builder — single source for all WA templates.
// Used by admin to generate wa.me links with pre-filled text.
// No WhatsApp API code — only URL generation.

import { siteConfig } from './siteConfig';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type Language = 'en' | 'hi';

const statusLabels: Record<Language, Record<OrderStatus, string>> = {
  en: {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready for pickup/delivery',
    completed: 'Completed',
    cancelled: 'Cancelled',
  },
  hi: {
    pending: 'लंबित',
    confirmed: 'पुष्टि हुई',
    preparing: 'तैयार हो रहा है',
    ready: 'पिकअप/डिलीवरी के लिए तैयार',
    completed: 'पूरा हुआ',
    cancelled: 'रद्द',
  },
};

const statusEmoji: Record<OrderStatus, string> = {
  pending: '⏳',
  confirmed: '✅',
  preparing: '👨‍🍳',
  ready: '📦',
  completed: '✅',
  cancelled: '❌',
};

export interface OrderWhatsAppData {
  orderNumber: string;
  customerName: string;
  customerPhone: string; // E.164
  items: Array<{ name: string; qty: number; unitPrice: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  fulfilmentType: 'pickup' | 'delivery';
  address?: string | null;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. '08:00–10:00'
  status: OrderStatus;
  notes?: string | null;
}

function formatCurrency(amount: number, currencySymbol: string): string {
  return `${currencySymbol}${amount.toLocaleString('en-IN')}`;
}

function buildOrderLines(
  items: OrderWhatsAppData['items'],
  currencySymbol: string,
  lang: Language
): string {
  void lang;
  const lines = items.map(
    (item) => `• ${item.name} × ${item.qty} = ${formatCurrency(item.unitPrice * item.qty, currencySymbol)}`
  );
  return lines.join('\n');
}

function buildOrderDetails(
  data: OrderWhatsAppData,
  lang: Language,
  isUpdate: boolean
): string {
  const { cafe } = siteConfig;
  const currencySymbol = cafe.fulfilment.currencySymbol;
  const statusLabel = statusLabels[lang][data.status];
  const statusIcon = statusEmoji[data.status];
  const dateStr = new Date(data.date).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const lines: string[] = [];

  // Header
  lines.push(`${statusIcon} *${cafe.name} — Order ${isUpdate ? 'Update' : 'Confirmation'}*`);
  lines.push(`Order: ${data.orderNumber}`);
  lines.push(`Status: ${statusLabel}`);
  lines.push('');

  // Customer
  lines.push(`👤 ${data.customerName}`);
  lines.push(`📞 ${data.customerPhone}`);
  lines.push('');

  // Items
  lines.push(lang === 'en' ? '🧾 *Items:*' : '🧾 *आइटम:*');
  lines.push(buildOrderLines(data.items, currencySymbol, lang));
  lines.push('');

  // Totals
  lines.push(`${lang === 'en' ? 'Subtotal' : 'उप-योग'}: ${formatCurrency(data.subtotal, currencySymbol)}`);
  if (data.fulfilmentType === 'delivery' && data.deliveryFee > 0) {
    lines.push(`${lang === 'en' ? 'Delivery fee' : 'डिलीवरी शुल्क'}: ${formatCurrency(data.deliveryFee, currencySymbol)}`);
  }
  lines.push(`${lang === 'en' ? '*Total*' : '*कुल*'}: ${formatCurrency(data.total, currencySymbol)}`);
  lines.push('');

  // Fulfilment
  lines.push(
    lang === 'en'
      ? `📍 ${data.fulfilmentType === 'delivery' ? 'Delivery' : 'Pickup'} · ${dateStr} · ${data.timeSlot}`
      : `📍 ${data.fulfilmentType === 'delivery' ? 'डिलीवरी' : 'पिकअप'} · ${dateStr} · ${data.timeSlot}`
  );
  if (data.fulfilmentType === 'delivery' && data.address) {
    lines.push(`${lang === 'en' ? 'Address' : 'पता'}: ${data.address}`);
  }
  lines.push('');

  // Notes
  if (data.notes) {
    lines.push(`${lang === 'en' ? 'Notes' : 'नोट्स'}: ${data.notes}`);
    lines.push('');
  }

  // Footer
  lines.push(`${lang === 'en' ? 'Thank you for ordering from' : 'ऑर्डर के लिए धन्यवाद'} ${cafe.name}!`);
  lines.push(lang === 'en' ? 'Questions? Reply to this message.' : 'सवाल? इस मैसेज का जवाब दें।');

  return lines.join('\n');
}

export function buildOrderConfirmationUrl(data: OrderWhatsAppData, lang: Language = 'en'): string {
  const text = buildOrderDetails(data, lang, false);
  const encoded = encodeURIComponent(text);
  return `${siteConfig.developer.whatsapp}?text=${encoded}`;
}

export function buildOrderUpdateUrl(data: OrderWhatsAppData, lang: Language = 'en'): string {
  const text = buildOrderDetails(data, lang, true);
  const encoded = encodeURIComponent(text);
  return `${siteConfig.developer.whatsapp}?text=${encoded}`;
}

/**
 * Build the plain-text confirmation message for an order (no URL encoding).
 * Used by the admin order detail page for the "Copy message" button.
 */
export function buildOrderConfirmationMessage(
  data: OrderWhatsAppData,
  lang: Language = 'en'
): string {
  return buildOrderDetails(data, lang, false);
}

/**
 * Build the plain-text status-update message for an order (no URL encoding).
 * Used by the admin order detail page for the "Copy message" button.
 */
export function buildOrderUpdateMessage(
  data: OrderWhatsAppData,
  lang: Language = 'en'
): string {
  return buildOrderDetails(data, lang, true);
}

/**
 * Normalize a phone number to digits-only international form (no "+"),
 * suitable for wa.me links. Defaults to +91 country code when the number
 * does not already carry one.
 */
export function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('91') && digits.length > 10) return digits;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Build a wa.me URL for a given phone number and message text.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizeWaPhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryUrl(
  name: string,
  phone: string,
  message: string,
  lang: Language = 'en'
): string {
  const { cafe } = siteConfig;
  const lines: string[] = [];
  lines.push(`${lang === 'en' ? 'New enquiry from' : 'नई पूछताछ'} ${cafe.name}`);
  lines.push('');
  lines.push(`👤 ${name}`);
  lines.push(`📞 ${phone}`);
  lines.push('');
  lines.push(`${lang === 'en' ? 'Message' : 'संदेश'}: ${message}`);
  lines.push('');
  lines.push(`${lang === 'en' ? 'Please respond at your earliest convenience.' : 'कृपया जल्द से जल्द जवाब दें।'}`);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `${siteConfig.developer.whatsapp}?text=${encoded}`;
}