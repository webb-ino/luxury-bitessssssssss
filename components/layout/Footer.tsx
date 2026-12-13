'use client';

import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { siteConfig } from '@/lib/siteConfig';

export function Footer() {
  const { t } = useI18n();
  const cafe = siteConfig.cafe;
  const dev = siteConfig.developer;

  return (
    <footer className="bg-ink px-5 py-14 text-paper sm:px-8">
      <div className="mx-auto grid max-w-site gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-semibold">{cafe.name}</p>
          <p className="mt-2 max-w-[26ch] font-body text-sm text-paper/70">{cafe.tagline.en}</p>
        </div>

        <div>
          <h2 className="font-body text-xs uppercase tracking-[0.25em] text-saffron">
            {t.footer.visit}
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-paper/80">{cafe.address}</p>
          <p className="mt-2 font-body text-sm text-paper/80">{cafe.hours.en}</p>
        </div>

        <div>
          <h2 className="font-body text-xs uppercase tracking-[0.25em] text-saffron">
            {t.footer.contact}
          </h2>
          <ul className="mt-3 space-y-1 font-body text-sm text-paper/80">
            <li>
              <a href={cafe.phoneHref} className="transition-colors hover:text-saffron">
                {cafe.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${cafe.email}`} className="transition-colors hover:text-saffron">
                {cafe.email}
              </a>
            </li>
            <li>
              <a
                href={cafe.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-saffron"
              >
                {cafe.instagramHandle}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-body text-xs uppercase tracking-[0.25em] text-saffron">
            {t.footer.follow}
          </h2>
          <nav className="mt-3 space-y-1 font-body text-sm text-paper/80">
            <Link href="/process/" className="block transition-colors hover:text-saffron">
              {t.nav.process}
            </Link>
            <Link href="/experience/" className="block transition-colors hover:text-saffron">
              {t.nav.experience}
            </Link>
            <Link href="/about/" className="block transition-colors hover:text-saffron">
              {t.nav.about}
            </Link>
            <Link href="/contacts/" className="block transition-colors hover:text-saffron">
              {t.nav.contacts}
            </Link>
            <Link href="/privacy/" className="block transition-colors hover:text-saffron">
              Privacy &amp; cookies
            </Link>
          </nav>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-site border-t border-paper/15 pt-6">
        <p className="font-body text-xs text-paper/60">{t.footer.credit}</p>
        <p className="mt-1 font-body text-xs text-paper/60">
          {t.footer.contactLine.split(':')[0]}:{' '}
          <a href={dev.emailHref} className="transition-colors hover:text-saffron">
            {dev.email}
          </a>
          {' | '}
          <a href={dev.phoneHref} className="transition-colors hover:text-saffron">
            {dev.phone}
          </a>
        </p>
      </div>
    </footer>
  );
}
