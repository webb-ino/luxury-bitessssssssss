'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { httpsCallable } from 'firebase/functions';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart-context';
import { siteConfig } from '@/lib/siteConfig';
import { functions as fbFunctions } from '@/lib/firebase';
import type { FulfilmentType } from '@/lib/types';

type Errors = {
  name?: boolean;
  phone?: boolean;
  address?: boolean;
  date?: boolean;
  consent?: boolean;
};

type CreateOrderResult = {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
};

const TIME_SLOTS = [
  '08:00–10:00',
  '10:00–12:00',
  '12:00–14:00',
  '14:00–16:00',
  '16:00–18:00',
  '18:00–20:00',
];

export default function CheckoutPage() {
  const { t, lang } = useI18n();
  const { lines, subtotal, count, clearCart } = useCart();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(
    siteConfig.cafe.fulfilment.pickupOnly ? 'pickup' : 'pickup'
  );
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Honeypot: hidden from humans; bots fill it, so a non-empty value means spam.
  const [honey, setHoney] = useState('');

  const deliveryFee = 0; // finalized server-side by createOrder
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = true;
    if (!phone.trim()) nextErrors.phone = true;
    if (fulfilment === 'delivery' && !address.trim()) nextErrors.address = true;
    if (!date) nextErrors.date = true;
    if (!consent) nextErrors.consent = true;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setErrorMessage(nextErrors.consent ? t.checkout.consentRequired : t.checkout.required);
      return;
    }
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const callable = httpsCallable<Record<string, unknown>, CreateOrderResult>(
        fbFunctions,
        'createOrder',
      );
      const result = await callable({
        items: lines.map((line) => ({ productId: line.productId, qty: line.qty })),
        fulfilment: { type: fulfilment, address: address || undefined, date, timeSlot },
        customer: { name: name.trim(), phone: phone.trim(), email: email.trim() || undefined },
        notes: notes.trim() || undefined,
        whatsappConsent: true,
        honey,
      });
      clearCart();
      router.push(`/order-placed/?order=${encodeURIComponent(result.data.orderNumber)}`);
    } catch (err) {
      setSubmitting(false);
      const code =
        typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      setErrorMessage(
        lang === 'hi'
          ? code === 'failed-precondition'
            ? 'कोई आइटम अब उपलब्ध नहीं है — कृपया कार्ट जाँचें।'
            : 'ऑर्डर नहीं हो सका। कृपया फिर कोशिश करें।'
          : code === 'failed-precondition'
            ? 'Something in your cart is no longer available — please review it.'
            : 'We couldn’t place the order. Please try again.',
      );
    }
  };

  if (count === 0) {
    return (
      <PageShell>
        <section className="mx-auto w-full max-w-site px-6 pt-28 pb-20 sm:px-10 lg:pt-36">
          <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
            {t.checkout.title}
          </h1>
          <p className="mt-6 text-ink/60">{t.checkout.emptyCart}</p>
          <Link
            href="/#shop"
            className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
          >
            {t.hero.viewMenu}
          </Link>
        </section>
      </PageShell>
    );
  }

  const inputCls = (hasError?: boolean) =>
    `w-full rounded-xl border bg-paper px-4 py-3 font-body text-ink placeholder:text-ink/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron ${
      hasError ? 'border-red-600' : 'border-ink/20'
    }`;

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-site px-6 pt-28 pb-20 sm:px-10 lg:pt-36">
        <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
          {t.checkout.title}
        </h1>

        <form onSubmit={handleSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
          <div className="space-y-10">
            <fieldset>
              <legend className="font-display text-xl font-semibold text-ink">
                {t.checkout.yourDetails}
              </legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.name}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className={inputCls(errors.name)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.phone}
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    placeholder="+91"
                    className={inputCls(errors.phone)}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.emailOptional}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className={inputCls()}
                  />
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="font-display text-xl font-semibold text-ink">
                {t.checkout.fulfilment}
              </legend>
              <div className="mt-4 flex gap-3">
                {(['pickup', 'delivery'] as const)
                  .filter((type) => type === 'pickup' || !siteConfig.cafe.fulfilment.pickupOnly)
                  .map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFulfilment(type)}
                      aria-pressed={fulfilment === type}
                      className={`rounded-full border px-5 py-2 font-body text-sm transition-colors ${
                        fulfilment === type
                          ? 'border-ink bg-ink text-paper'
                          : 'border-ink/20 text-ink hover:border-ink'
                      }`}
                    >
                      {type === 'pickup' ? t.checkout.pickup : t.checkout.delivery}
                    </button>
                  ))}
              </div>

              {fulfilment === 'delivery' && (
                <label className="mt-4 block">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.address}
                  </span>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={2}
                    className={inputCls(errors.address)}
                  />
                  <span className="mt-1 block font-body text-xs text-ink/50">
                    {lang === 'hi'
                      ? `हम ${siteConfig.cafe.fulfilment.deliveryRadiusKm} किमी तक डिलीवरी करते हैं`
                      : `We deliver within ${siteConfig.cafe.fulfilment.deliveryRadiusKm} km`}
                  </span>
                </label>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.date}
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toLocaleDateString('en-CA')}
                    className={inputCls(errors.date)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-body text-sm text-ink/70">
                    {t.checkout.timeSlot}
                  </span>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className={inputCls()}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <label className="block">
              <span className="mb-1.5 block font-body text-sm text-ink/70">{t.checkout.notes}</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder={t.checkout.notesPlaceholder}
                className={inputCls()}
              />
            </label>

            {/* Honeypot — visually hidden and off the tab order. */}
            <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this field empty
                <input
                  type="text"
                  name="honey"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                />
              </label>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-ink/10 bg-paper p-6 lg:sticky lg:top-28">
            <ul className="space-y-3">
              {lines.map((line) => (
                <li key={line.productId} className="flex justify-between font-body text-sm text-ink">
                  <span>
                    {line.name[lang]} × {line.qty}
                  </span>
                  <span className="font-medium">
                    {siteConfig.cafe.fulfilment.currencySymbol}
                    {line.unitPrice * line.qty}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 font-body text-sm text-ink">
              <div className="flex justify-between">
                <span>{t.cart.subtotal}</span>
                <span>
                  {siteConfig.cafe.fulfilment.currencySymbol}
                  {subtotal}
                </span>
              </div>
              {fulfilment === 'delivery' && (
                <div className="flex justify-between text-ink/60">
                  <span>{t.checkout.deliveryFee}</span>
                  <span>
                    {siteConfig.cafe.fulfilment.currencySymbol}
                    {deliveryFee}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-display text-lg font-semibold">
                <span>{t.checkout.total}</span>
                <span>
                  {siteConfig.cafe.fulfilment.currencySymbol}
                  {total}
                </span>
              </div>
            </div>

            <label className="mt-5 flex items-start gap-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-saffron"
              />
              <span
                className={`font-body text-sm ${errors.consent ? 'text-red-600' : 'text-ink/80'}`}
              >
                {t.checkout.whatsappConsent}
              </span>
            </label>

            {errorMessage && (
              <p role="alert" className="mt-4 font-body text-sm text-red-600">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded-full bg-saffron px-6 py-3 font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa disabled:opacity-60"
            >
              {submitting
                ? lang === 'hi'
                  ? 'ऑर्डर हो रही है…'
                  : 'Placing order…'
                : t.checkout.placeOrder}
            </button>
          </aside>
        </form>
      </section>
    </PageShell>
  );
}
