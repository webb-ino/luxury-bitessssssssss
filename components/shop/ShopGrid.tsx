'use client';

import React, { useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { categories, getAllProducts } from '@/lib/seed-products';
import { ProductCard } from './ProductCard';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

export function ShopGrid() {
  const { lang, t } = useI18n();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('featured');

  const visible = useMemo(() => {
    let list = activeCategory
      ? getAllProducts().filter((p) => p.categoryId === activeCategory)
      : getAllProducts();

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
        break;
      default:
        list = [...list].sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return list;
  }, [activeCategory, sort, lang]);

  return (
    <section className="mx-auto max-w-site px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            aria-pressed={activeCategory === null}
            className={`rounded-full px-4 py-2 font-body text-sm transition-colors ${
              activeCategory === null
                ? 'bg-ink text-paper'
                : 'bg-paper text-ink hover:bg-cocoa/10'
            }`}
          >
            {t.shop.filterAll}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              aria-pressed={activeCategory === cat.id}
              className={`rounded-full px-4 py-2 font-body text-sm transition-colors ${
                activeCategory === cat.id
                  ? 'bg-ink text-paper'
                  : 'bg-paper text-ink hover:bg-cocoa/10'
              }`}
            >
              {cat.name[lang]}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-body text-sm text-cocoa">
          {t.shop.sort}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-cocoa/30 bg-paper px-3 py-2 font-body text-sm text-ink"
          >
            <option value="featured">{t.shop.sortFeatured}</option>
            <option value="price-asc">{t.shop.sortPriceAsc}</option>
            <option value="price-desc">{t.shop.sortPriceDesc}</option>
            <option value="name">{t.shop.sortName}</option>
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="py-20 text-center font-body text-cocoa">{t.shop.empty}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
