'use client';

import React from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart-context';
import { siteConfig } from '@/lib/siteConfig';

export default function CartPage() {
  const { t, lang } = useI18n();
  const { lines, subtotal, updateQty, removeItem, clearCart } = useCart();

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-site px-6 pt-28 pb-20 sm:px-10 lg:pt-36">
        <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
          {t.cart.title}
        </h1>

        {lines.length === 0 ? (
          <div className="mt-12 flex flex-col items-start gap-4">
            <p className="text-ink/60">{t.cart.empty}</p>
            <Link
              href="/#shop"
              className="rounded-full bg-saffron px-6 py-3 font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
            >
              {t.hero.viewMenu}
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {lines.map((line) => (
                <li key={line.productId} className="flex gap-5 py-5">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                    {line.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={line.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/?slug=${line.slug}`}
                      className="font-display text-lg font-medium text-ink hover:text-cocoa"
                    >
                      {line.name[lang]}
                    </Link>
                    <p className="mt-0.5 font-body text-sm text-ink/60">
                      {siteConfig.cafe.fulfilment.currencySymbol}
                      {line.unitPrice}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center rounded-full border border-ink/15">
                        <button
                          onClick={() => updateQty(line.productId, line.qty - 1)}
                          aria-label="−"
                          className="px-3 py-1.5 text-ink/70 hover:text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-[1.5rem] text-center font-body text-sm text-ink">
                          {line.qty}
                        </span>
                        <button
                          onClick={() => updateQty(line.productId, line.qty + 1)}
                          aria-label="+"
                          className="px-3 py-1.5 text-ink/70 hover:text-ink"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(line.productId)}
                        className="font-body text-xs text-ink/50 underline-offset-2 hover:text-cocoa hover:underline"
                      >
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                  <p className="font-body font-semibold text-ink">
                    {siteConfig.cafe.fulfilment.currencySymbol}
                    {line.unitPrice * line.qty}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <button
                onClick={clearCart}
                className="font-body text-sm text-ink/50 underline-offset-2 hover:text-cocoa hover:underline"
              >
                {lang === 'hi' ? 'सब हटाएँ' : 'Clear cart'}
              </button>
              <div className="w-full max-w-sm">
                <div className="flex items-center justify-between font-body text-ink">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-display text-xl font-semibold">
                    {siteConfig.cafe.fulfilment.currencySymbol}
                    {subtotal}
                  </span>
                </div>
                <Link
                  href="/checkout/"
                  className="mt-5 block rounded-full bg-saffron px-6 py-3 text-center font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
                >
                  {t.cart.checkout}
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}
