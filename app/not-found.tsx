'use client';

import React from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <PageShell>
      <section className="flex min-h-screen flex-col items-center justify-center px-5 text-center sm:px-8">
        <h1 className="font-display text-8xl font-medium text-saffron/30">404</h1>
        <p className="mt-4 font-display text-3xl font-medium">Page not found</p>
        <p className="mt-4 max-w-[40ch] font-body text-cocoa">
          Sorry, we couldn&apos;t find that page. The crumbs may have been swept up.
        </p>
        <Link href="/">
          <Button variant="primary" className="mt-8">
            Back to the counter
          </Button>
        </Link>
      </section>
    </PageShell>
  );
}
