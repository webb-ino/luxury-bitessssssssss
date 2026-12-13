'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import type { Product } from '@/lib/types';
import { useCart } from '@/lib/cart-context';

export function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useI18n();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  const soldOut = product.soldOut || (product.stock !== null && product.stock <= 0);
  const maxQty = product.stock ?? 99;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-paper">
      <Link href={`/product/?slug=${product.slug}`} className="relative block overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name[lang]}
          className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-body text-xs text-paper">
            {t.shop.soldOut}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-medium">{product.name[lang]}</h3>
          <span className="font-body text-sm font-semibold text-saffron">
            ₹{product.price}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 font-body text-sm text-cocoa">
          {product.description[lang]}
        </p>

        <ul className="mt-2 flex flex-wrap gap-1.5">
          {product.tags.map((tag, i) => (
            <li
              key={i}
              className="rounded-full bg-leaf/15 px-2.5 py-0.5 font-body text-[11px] text-leaf"
            >
              {tag[lang]}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center gap-2 pt-4">
          {soldOut ? (
            <span className="flex-1 rounded-full bg-cocoa/10 py-2.5 text-center font-body text-sm text-cocoa">
              {t.shop.soldOut}
            </span>
          ) : (
            <>
              <div className="flex items-center rounded-full border border-cocoa/30">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 py-1.5 font-body text-cocoa transition-colors hover:text-saffron"
                >
                  −
                </button>
                <span aria-live="polite" className="w-6 text-center font-body text-sm">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3 py-1.5 font-body text-cocoa transition-colors hover:text-saffron"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => addItem(product, qty)}
                className="flex-1 rounded-full bg-saffron px-4 py-2.5 font-body text-sm font-medium text-paper transition-colors duration-300 hover:bg-cocoa"
              >
                {t.shop.addToCart}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
