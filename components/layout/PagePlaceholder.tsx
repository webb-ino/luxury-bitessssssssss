'use client';

import React from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { useI18n } from '@/lib/i18n';

// Temporary body for pages that get real content in later milestones.
export function PagePlaceholder({ title }: { title: string }) {
  const { t } = useI18n();
  return (
    <PageShell>
      <section className="mx-auto flex min-h-[70vh] max-w-site flex-col items-start justify-center px-5 pt-24 sm:px-8">
        <h1 className="font-display text-5xl font-medium sm:text-7xl">{title}</h1>
        <p className="mt-6 max-w-[52ch] font-body text-base text-cocoa">{t.shop.empty}</p>
      </section>
    </PageShell>
  );
}
