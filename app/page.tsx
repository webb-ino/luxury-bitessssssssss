'use client';

import React from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';
import { RotatingBadge } from '@/components/home/RotatingBadge';
import { FloatingRows } from '@/components/home/FloatingRows';
import { ShopGrid } from '@/components/shop/ShopGrid';
import { siteConfig } from '@/lib/siteConfig';

const TESTIMONIALS = [
  {
    quote: {
      en: 'The sourdough tastes like the ones I grew up with in Pune — crust that sings, crumb like cloud.',
      hi: 'यह सॉरडो पुणे वाले दिनों जैसा ही है — टनकन क्रस्ट, बादल जैसा भीतर।',
    },
    name: { en: 'Meera D.', hi: 'मीरा डी.' },
  },
  {
    quote: {
      en: 'Ordered my daughter\'s birthday cake here. Not a slice was left by evening.',
      hi: 'बेटी का बर्थडे केक यहीं से लिया। शाम तक एक भी स्लाइस नहीं बची।',
    },
    name: { en: 'Arjun K.', hi: 'अर्जुन के.' },
  },
  {
    quote: {
      en: 'You can taste the patience in everything — slow proofs, real butter, no shortcuts.',
      hi: 'हर चीज़ में धैर्य का स्वाद है — धीमी खमीर, असली मक्खन, कोई शॉर्टकट नहीं।',
    },
    name: { en: 'Sana R.', hi: 'साना र.' },
  },
];

export default function HomePage() {
  const { t, lang } = useI18n();

  return (
    <PageShell>
      <section className="flex min-h-screen flex-col items-center justify-center px-5 text-center sm:px-8">
        <h1 className="max-w-[18ch] font-display text-6xl font-medium leading-[1.05] sm:text-8xl">
          {lang === 'hi' ? 'रोज़ ताज़ा, हमेशा घर का बना' : 'Baked slowly,\neaten sooner'}
        </h1>
        <p className="mt-6 max-w-[44ch] font-body text-lg text-cocoa">
          {siteConfig.cafe.tagline[lang]}
        </p>
        <a
          href="#shop"
          className="mt-10 inline-flex items-center justify-center rounded-full bg-saffron px-8 py-4 font-body text-sm font-medium text-paper transition-colors duration-300 hover:bg-cocoa"
        >
          {t.hero.viewMenu}
        </a>
        <RotatingBadge label={t.hero.scrollToDiscover} className="mt-16" />
      </section>

      <FloatingRows />

      <section id="shop" className="mx-auto w-full max-w-site px-6 py-24 sm:px-10">
        <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          {t.shop.title}
        </h2>
        <div className="mt-8">
          <ShopGrid />
        </div>
      </section>

      <section className="bg-cocoa px-6 py-24 text-paper sm:px-10">
        <div className="mx-auto grid max-w-site gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              {lang === 'hi' ? 'आटे से लेकर टेबल तक' : 'From flour to table'}
            </h2>
            <p className="mt-5 max-w-prose font-body leading-relaxed text-paper/80">
              {lang === 'hi'
                ? 'हम रात भर खमीर उठाते हैं, देसी घी और असली मक्खन से बेक करते हैं, और हर रोज़ सुबह थोड़ा ही बनाते हैं — ताकि जो मिले, वह ताज़ा मिले।'
                : 'We ferment overnight, bake with real butter and nothing artificial, and make small batches each morning — so whatever is on the counter is fresh from today\'s oven.'}
            </p>
            <Link
              href="/process/"
              className="mt-8 inline-block rounded-full border border-paper/40 px-6 py-3 font-body text-sm text-paper transition-colors hover:border-paper"
            >
              {t.nav.process}
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              { n: '12', en: 'hours of slow proof', hi: 'घंटे धीमी खमीर' },
              { n: '6', en: 'bakes a week, never frozen', hi: 'बेक हफ़्ते में, कभी फ्रोज़न नहीं' },
              { n: '100%', en: 'real butter, real cream', hi: 'असली मक्खन, असली क्रीम' },
              { n: '1', en: 'small batch at a time', hi: 'एक बार में छोटा बैच' },
            ].map((stat) => (
              <li key={stat.en} className="rounded-2xl bg-paper/10 p-6">
                <p className="font-display text-3xl font-semibold">{stat.n}</p>
                <p className="mt-1 font-body text-sm text-paper/70">{stat[lang]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-site px-6 py-24 sm:px-10">
        <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          {lang === 'hi' ? 'ग्राहक क्या कहते हैं' : 'From our regulars'}
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <li key={item.name.en} className="rounded-2xl border border-ink/10 bg-paper p-7">
              <blockquote className="font-body leading-relaxed text-ink/80">
                “{item.quote[lang]}”
              </blockquote>
              <footer className="mt-5 font-body text-sm font-medium text-cocoa">
                — {item.name[lang]}
              </footer>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-ink/10 px-6 py-24 sm:px-10">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              {t.footer.hours}
            </h2>
            <dl className="mt-6 space-y-2 font-body text-ink/80">
              <div className="flex justify-between max-w-xs">
                <dt>{lang === 'hi' ? 'मंगल – रवि' : 'Tue – Sun'}</dt>
                <dd>8:00 – 21:00</dd>
              </div>
              <div className="flex justify-between max-w-xs text-ink/50">
                <dt>{lang === 'hi' ? 'सोम' : 'Monday'}</dt>
                <dd>{lang === 'hi' ? 'बंद' : 'Closed'}</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              {t.footer.visit}
            </h2>
            <address className="mt-6 not-italic font-body text-ink/80">
              {siteConfig.cafe.address}
              <br />
              {siteConfig.cafe.city}, {siteConfig.cafe.country}
            </address>
            <p className="mt-4 font-body text-ink/80">
              <a href={siteConfig.cafe.phoneHref} className="hover:text-cocoa">
                {siteConfig.cafe.phone}
              </a>
              {' · '}
              <a href={`mailto:${siteConfig.cafe.email}`} className="hover:text-cocoa">
                {siteConfig.cafe.email}
              </a>
            </p>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                `${siteConfig.cafe.name} ${siteConfig.cafe.address}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-block rounded-full border border-ink/20 px-6 py-3 font-body text-sm text-ink transition-colors hover:border-ink"
            >
              {lang === 'hi' ? 'नक्शे पर देखें' : 'Open in maps'}
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
