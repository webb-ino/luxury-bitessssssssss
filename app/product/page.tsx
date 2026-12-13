'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart-context';
import { getProductBySlug } from '@/lib/seed-products';
import { siteConfig } from '@/lib/siteConfig';

const ALLERGEN_LABELS: Record<string, { en: string; hi: string }> = {
  gluten: { en: 'Gluten', hi: 'ग्लूटेन' },
  dairy: { en: 'Dairy', hi: 'डेयरी' },
  egg: { en: 'Egg', hi: 'अंडा' },
  nuts: { en: 'Nuts', hi: 'मेवे' },
  seeds: { en: 'Seeds', hi: 'बीज' },
  soy: { en: 'Soy', hi: 'सोया' },
  sesame: { en: 'Sesame', hi: 'तिल' },
};

function ProductDetail() {
  const { t, lang } = useI18n();
  const { addItem } = useCart();
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug') ?? '';
  const product = useMemo(() => getProductBySlug(slug), [slug]);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setQty(1);
    setActiveImage(0);
  }, [slug]);

  if (!product) {
    return (
      <PageShell>
        <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="font-display text-3xl font-semibold text-ink">
            {t.shop.empty}
          </h1>
          <Link
            href="/#shop"
            className="font-body text-sm uppercase tracking-[0.2em] text-saffron transition-colors hover:text-cocoa"
          >
            {t.hero.viewMenu}
          </Link>
        </section>
      </PageShell>
    );
  }

  const isSoldOut = product.soldOut || product.stock === 0;
  const maxQty = product.stock ?? 99;

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-site px-6 pt-28 pb-20 sm:px-10 lg:pt-36">
        <Link
          href="/#shop"
          className="font-body text-sm text-ink/60 transition-colors hover:text-ink"
        >
          ← {t.hero.viewMenu}
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-cream">
              {product.images[activeImage] && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={product.images[activeImage]}
                  alt={product.name[lang]}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-4 flex gap-3">
                {product.images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => setActiveImage(i)}
                    aria-label={`${product.name[lang]} — ${i + 1}`}
                    aria-pressed={activeImage === i}
                    className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors ${
                      activeImage === i ? 'border-saffron' : 'border-transparent opacity-70'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {isSoldOut && (
              <span className="inline-block rounded-full bg-cocoa/15 px-3 py-1 font-body text-xs font-semibold uppercase tracking-wider text-cocoa">
                {t.shop.soldOut}
              </span>
            )}
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">
              {product.name[lang]}
            </h1>
            <p className="mt-4 font-body text-lg text-ink/70">{product.description[lang]}</p>

            <p className="mt-6 font-display text-2xl font-semibold text-ink">
              {siteConfig.cafe.fulfilment.currencySymbol}
              {product.price}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag.en}
                  className="rounded-full bg-leaf/15 px-3 py-1 font-body text-xs font-medium text-leaf"
                >
                  {tag[lang]}
                </span>
              ))}
            </div>

            {product.allergens.length > 0 && (
              <p className="mt-4 font-body text-sm text-ink/60">
                {lang === 'hi' ? 'एलर्जेन: ' : 'Contains: '}
                {product.allergens
                  .map((a) => ALLERGEN_LABELS[a]?.[lang] ?? a)
                  .join(', ')}
              </p>
            )}

            {!isSoldOut && (
              <div className="mt-8 flex items-center gap-4">
                <div className="flex items-center rounded-full border border-ink/20">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="−"
                    className="px-4 py-2 text-ink/70 hover:text-ink"
                  >
                    −
                  </button>
                  <span className="min-w-[2rem] text-center font-body font-medium text-ink">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    aria-label="+"
                    className="px-4 py-2 text-ink/70 hover:text-ink"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => addItem(product, qty)}
                  className="rounded-full bg-saffron px-8 py-3 font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
                >
                  {t.shop.addToCart}
                </button>
              </div>
            )}

            {product.stock !== null && product.stock > 0 && product.stock <= 5 && (
              <p className="mt-3 font-body text-sm text-cocoa">
                {lang === 'hi'
                  ? `अभी ${product.stock} बचे हैं`
                  : `Only ${product.stock} left today`}
              </p>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetail />
    </Suspense>
  );
}
