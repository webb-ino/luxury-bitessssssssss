'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart-context';
import { siteConfig } from '@/lib/siteConfig';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { lines, subtotal, updateQty, removeItem } = useCart();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      aria-hidden={!open}
      className={`fixed inset-0 z-[60] ${open ? 'visible' : 'invisible'}`}
    >
      <button
        aria-label={t.nav.close}
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <h2 className="font-display text-xl font-semibold text-ink">{t.cart.title}</h2>
          <button
            onClick={onClose}
            aria-label={t.nav.close}
            className="text-ink/60 transition-colors hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-ink/60">{t.cart.empty}</p>
            <Link
              href="/#shop"
              onClick={onClose}
              className="font-body text-sm uppercase tracking-[0.2em] text-saffron transition-colors hover:text-cocoa"
            >
              {t.hero.viewMenu}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.productId} className="flex gap-4 py-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {line.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={line.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/?slug=${line.slug}`}
                      onClick={onClose}
                      className="font-body text-sm font-medium text-ink hover:text-cocoa"
                    >
                      {line.name.en}
                    </Link>
                    <p className="mt-0.5 font-body text-sm text-ink/60">
                      {siteConfig.cafe.fulfilment.currencySymbol}
                      {line.unitPrice}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-ink/15">
                        <button
                          onClick={() => updateQty(line.productId, line.qty - 1)}
                          aria-label="−"
                          className="px-2.5 py-1 text-ink/70 hover:text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-[1.5rem] text-center font-body text-sm text-ink">
                          {line.qty}
                        </span>
                        <button
                          onClick={() => updateQty(line.productId, line.qty + 1)}
                          aria-label="+"
                          className="px-2.5 py-1 text-ink/70 hover:text-ink"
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
                  <p className="font-body text-sm font-semibold text-ink">
                    {siteConfig.cafe.fulfilment.currencySymbol}
                    {line.unitPrice * line.qty}
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink/10 px-6 py-5">
              <div className="flex items-center justify-between font-body text-sm text-ink">
                <span>{t.cart.subtotal}</span>
                <span className="font-semibold">
                  {siteConfig.cafe.fulfilment.currencySymbol}
                  {subtotal}
                </span>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/checkout/"
                  onClick={onClose}
                  className="rounded-full bg-saffron px-6 py-3 text-center font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
                >
                  {t.cart.checkout}
                </Link>
                <Link
                  href="/cart/"
                  onClick={onClose}
                  className="rounded-full border border-ink/20 px-6 py-3 text-center font-body text-sm text-ink transition-colors hover:border-ink"
                >
                  {t.cart.viewCart}
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
