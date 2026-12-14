'use client';

import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';

export default function AdminHelpPage() {
  const { t } = useI18n();
  const dev = siteConfig.developer;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <h1 className="font-display text-2xl font-semibold text-ink mb-6">
          {t.admin.nav.help || 'Help & Support'}
        </h1>

        {/* Webbino contact area */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-8 mb-8">
          <h2 className="font-display text-lg font-semibold text-ink mb-6">
            {t.admin.help?.contact || 'Contact Webbino'}
          </h2>

          <div className="grid gap-4 md:grid-cols-2 text-cocoa font-body text-sm">
            <div>
              <h3 className="font-body text-cocoa mb-3">
                {t.admin.help?.developer || 'Website Developer'}
              </h3>
              <p>{dev.name}</p>
              <p>
                <a
                  href={dev.emailHref}
                  className="text-saffron hover:underline"
                >
                  {dev.email}
                </a>
              </p>
              <p>
                <a
                  href={dev.phoneHref}
                  className="text-saffron hover:underline"
                >
                  {dev.phone}
                </a>
              </p>
            </div>

            <div>
              <h3 className="font-body text-cocoa mb-3">
                {t.admin.help?.credit || 'Dashboard built and maintained by Webbino'}
              </h3>
              <p className="font-body text-xs text-cocoa/70">
                {t.admin.help?.support || 'Support: webbino0408@gmail.com | +91 9406422417'}
              </p>
            </div>
          </div>
        </section>

        {/* Email button */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.help?.emailUs || 'Email us'}
          </h2>
          <p className="font-body text-sm text-cocoa mb-4">
            {t.admin.help?.emailBody || 'Send a message to the admin team:'}
          </p>
          <button
            onClick={() => {
              const subject = encodeURIComponent(
                t.admin.help?.emailSubject || 'Subject: Inquiry about Luxury Bites Admin'
              );
              window.open(
                `mailto:${dev.email}?subject=${subject}`,
                '_blank'
              );
            }}
            className="w-full px-4 py-2 bg-leaf text-paper font-body text-sm font-medium rounded-lg hover:bg-leaf/90 transition-colors"
          >
            {t.admin.help?.sendEmail || 'Send Email'}
          </button>
        </section>

        {/* Call button */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.help?.callUs || 'Call us'}
          </h2>
          <button
            onClick={() => {
              window.open(dev.phoneHref, '_blank');
            }}
            className="w-full px-4 py-2 bg-leaf text-paper font-body text-sm font-medium rounded-lg hover:bg-leaf/90 transition-colors"
          >
            {t.admin.help?.callButton || `Call ${dev.phone}`}
          </button>
        </section>

        {/* WhatsApp button */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.help?.whatsapp || 'WhatsApp'}
          </h2>
          <button
            onClick={() => {
              const phone = dev.phone.replace(/\s+/g, '').replace('+', '');
              const text = encodeURIComponent(
                t.admin.help?.waMessage || 'Hello, I have a question about the admin panel.'
              );
              window.open(
                `https://wa.me/${phone}?text=${text}`,
                '_blank'
              );
            }}
            className="w-full px-4 py-2 bg-leaf text-paper font-body text-sm font-medium rounded-lg hover:bg-leaf/90 transition-colors"
          >
            {t.admin.help?.waButton || `WhatsApp ${dev.phone}`}
          </button>
          <p className="font-body text-xs text-cocoa/70 mt-2">
            {t.admin.help?.waNote || 'WhatsApp message (no API integration - opens wa.me)'} {' '}
          </p>
        </section>

        {/* Navigation */}
        <div className="mt-8 pt-8 border-t border-cocoa/10">
          <Link
            href="/admin"
            className="font-body text-sm text-cocoa hover:underline"
          >
            {t.admin.common.backToAdmin || '← Back to admin dashboard'}
          </Link>
        </div>
      </div>
    </main>
  );
}