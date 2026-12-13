'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart-context';
import { siteConfig } from '@/lib/siteConfig';
import { CartDrawer } from '@/components/cart/CartDrawer';

const NAV_KEYS = ['home', 'process', 'experience', 'about', 'contacts'] as const;
const NAV_HREFS: Record<(typeof NAV_KEYS)[number], string> = {
  home: '/',
  process: '/process/',
  experience: '/experience/',
  about: '/about/',
  contacts: '/contacts/',
};

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 mix-blend-difference sm:px-8">
        <Link
          href="/"
          className="font-display text-lg font-semibold text-paper"
          onClick={() => setOpen(false)}
        >
          {siteConfig.cafe.name}
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <div
            role="group"
            aria-label={t.common.language}
            className="flex items-center rounded-full border border-paper/40 text-xs text-paper"
          >
            {(['en', 'hi'] as const).map((l, i) => (
              <React.Fragment key={l}>
                {i > 0 && <span aria-hidden="true" className="text-paper/40">/</span>}
                <button
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    lang === l ? 'bg-paper text-ink' : 'hover:text-saffron'
                  }`}
                >
                  {l === 'en' ? t.common.english : t.common.hindi}
                </button>
              </React.Fragment>
            ))}
          </div>

          <button
            onClick={() => setCartOpen(true)}
            aria-label={`${t.nav.cart}${count > 0 ? ` (${count})` : ''}`}
            className="relative text-paper transition-colors hover:text-saffron"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current" strokeWidth="1.5">
              <path
                d="M6 8h12l-1 12H7L6 8zm3 0V6a3 3 0 016 0v2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-saffron px-1 font-body text-[10px] font-semibold text-paper">
                {count}
              </span>
            )}
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="overlay-menu"
            className="font-body text-sm uppercase tracking-[0.25em] text-paper transition-colors hover:text-saffron"
          >
            {open ? t.nav.close : t.nav.menu}
          </button>
        </div>
      </header>

      {/* Full-screen overlay menu */}
      <div
        id="overlay-menu"
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={`fixed inset-0 z-40 flex flex-col justify-center bg-ink px-8 transition-[opacity,visibility] duration-500 sm:px-16 ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <nav>
          <ul className="space-y-2">
            {NAV_KEYS.map((key, i) => (
              <li
                key={key}
                className={`transition-all duration-500 ${
                  open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
                style={{ transitionDelay: open ? `${120 + i * 70}ms` : '0ms' }}
              >
                <Link
                  href={NAV_HREFS[key]}
                  onClick={() => setOpen(false)}
                  className="font-display text-4xl font-medium text-paper transition-colors hover:text-saffron sm:text-6xl"
                >
                  {t.nav[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div
          className={`mt-12 space-y-1 font-body text-sm text-paper/70 transition-opacity duration-500 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: open ? '500ms' : '0ms' }}
        >
          <p>{siteConfig.cafe.address}</p>
          <p>{siteConfig.cafe.hours.en}</p>
        </div>
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
