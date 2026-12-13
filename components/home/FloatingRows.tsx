'use client';

import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { getAllProducts } from '@/lib/seed-products';

// 3 drifting rows of product photos under the hero.
// Row 1 left, row 2 right, row 3 left — different speeds, gentle bob, pause on hover.
// Content is duplicated once for a seamless CSS keyframe loop.
export function FloatingRows() {
  const { lang } = useI18n();
  const all = getAllProducts();

  const rows = [all.slice(0, 4), all.slice(4, 8), all.slice(8, 12)];

  const durations = ['46s', '58s', '52s'];

  return (
    <div className="space-y-6 overflow-hidden py-10">
      {rows.map((row, rowIndex) => {
        const items = [...row, ...row];
        return (
          <div
            key={rowIndex}
            className="marquee-viewport overflow-hidden"
            aria-hidden={rowIndex > 0}
          >
            <div
              className={`marquee-track ${rowIndex === 1 ? 'marquee-track--reverse' : ''}`}
              style={{ ['--marquee-duration' as string]: durations[rowIndex] }}
            >
              {items.map((product, i) => (
                <Link
                  key={`${product.id}-${i}`}
                  href={`/product/?slug=${product.slug}`}
                  tabIndex={rowIndex > 0 || i >= row.length ? -1 : 0}
                  className={`mr-6 inline-block shrink-0 overflow-hidden rounded-xl ${
                    rowIndex % 2 === 0 ? 'bob' : 'bob bob--delay'
                  }`}
                >
                  {/* Plain <img> — placeholder art is a local file; next/image needs width/height config for unoptimized remote-style paths */}
                  <img
                    src={product.images[0]}
                    alt={product.name[lang]}
                    className="h-40 w-56 object-cover sm:h-52 sm:w-72 lg:h-64 lg:w-88"
                    loading="lazy"
                  />
                  <p className="mt-2 px-1 font-body text-xs text-cocoa">
                    {product.name[lang]}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
