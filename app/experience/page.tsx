'use client';

import React from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { PagePlaceholder } from '@/components/layout/PagePlaceholder';
import { useI18n } from '@/lib/i18n';

export default function ExperiencePage() {
  const { t } = useI18n();
  return (
    <PageShell>
      <PagePlaceholder title={t.nav.experience} />
    </PageShell>
  );
}
