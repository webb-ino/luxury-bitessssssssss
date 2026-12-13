'use client';

import React from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';
import { siteConfig } from '@/lib/siteConfig';

export default function OrderPlacedPage() {
  const { lang } = useI18n();

  return (
    <PageShell>
      <section className="mx-auto flex min-h-[70vh] w-full max-w-site flex-col items-center justify-center px-6 py-24 text-center sm:px-10">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf/15">
          <svg viewBox="0 0 24 24" className="h-8 w-8 fill-none stroke-leaf" strokeWidth="1.5">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-8 font-display text-4xl font-semibold text-ink sm:text-5xl">
          {lang === 'hi' ? 'ऑर्डर मिल गई!' : 'Order received!'}
        </h1>
        <p className="mt-4 max-w-md font-body text-ink/70">
          {lang === 'hi'
            ? 'WhatsApp पर कन्फ़र्मेशन जल्द ही आ जाएगा।'
            : 'A WhatsApp confirmation will arrive shortly.'}
        </p>
        <p className="mt-2 font-body text-sm text-ink/50">
          {lang === 'hi'
            ? 'कोई सवाल हो? '
            : 'Any questions? '}
          <a
            href={siteConfig.cafe.phoneHref}
            className="text-cocoa underline-offset-2 hover:underline"
          >
            {siteConfig.cafe.phone}
          </a>
        </p>
        <Link
          href="/"
          className="mt-10 rounded-full bg-saffron px-8 py-3 font-body text-sm font-semibold text-paper transition-colors hover:bg-cocoa"
        >
          {lang === 'hi' ? 'होम पर जाएँ' : 'Back to home'}
        </Link>
      </section>
    </PageShell>
  );
}
