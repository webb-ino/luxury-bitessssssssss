'use client';

import React, { Suspense } from 'react';
import { AdminAuthProvider, useAdminAuth } from '@/lib/admin-auth';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import { siteConfig } from '@/lib/siteConfig';

function AdminHeader() {
  const { t } = useI18n();
  const { isAdmin, loading, signOut } = useAdminAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/admin/login');
    router.refresh();
  };

  if (loading) {
    return (
      <header className="border-b border-cocoa/20 bg-paper px-5 py-4 sm:px-8">
        <div className="font-display text-xl font-semibold text-ink animate-pulse">
          {siteConfig.cafe.name} — Dashboard
        </div>
      </header>
    );
  }

  if (!isAdmin) return null;

  return (
    <header className="border-b border-cocoa/20 bg-paper px-5 py-4 sm:px-8 flex items-center justify-between">
      <h1 className="font-display text-xl font-semibold text-ink">
        {siteConfig.cafe.name} — Dashboard
      </h1>
      <nav className="flex items-center gap-4 text-sm font-body">
        <Link href="/admin/overview" className="text-cocoa hover:text-ink">
          {t.admin.nav.overview}
        </Link>
        <Link href="/admin/orders" className="text-cocoa hover:text-ink">
          {t.admin.nav.orders}
        </Link>
        <Link href="/admin/revenue" className="text-cocoa hover:text-ink">
          {t.admin.nav.revenue}
        </Link>
        <Link href="/admin/reports" className="text-cocoa hover:text-ink">
          {t.admin.nav.reports}
        </Link>
        <Link href="/admin/products" className="text-cocoa hover:text-ink">
          {t.admin.nav.products}
        </Link>
        <Link href="/admin/enquiries" className="text-cocoa hover:text-ink">
          {t.admin.nav.enquiries}
        </Link>
        <Link href="/admin/customers" className="text-cocoa hover:text-ink">
          {t.admin.nav.customers}
        </Link>
        <Link href="/admin/settings" className="text-cocoa hover:text-ink">
          {t.admin.nav.settings}
        </Link>
        <Link href="/admin/help" className="text-cocoa hover:text-ink">
          {t.admin.nav.help}
        </Link>
        <button
          onClick={handleSignOut}
          className="text-saffron hover:underline text-sm font-body"
        >
          {t.admin.nav.signOut}
        </button>
      </nav>
    </header>
  );
}

function AdminContent({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAdminAuth();
  const router = useRouter();
  const { t } = useI18n();

  React.useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/admin/login?redirect=' + window.location.pathname);
      router.refresh();
    }
  }, [isAdmin, loading, router]);

  if (loading || !isAdmin) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="font-body text-cocoa animate-pulse">{t.admin.common.loading}</div>
      </main>
    );
  }

  return <main className="flex-1 p-5 sm:p-8">{children}</main>;
}

function AdminFooter() {
  return (
    <footer className="border-t border-cocoa/20 bg-paper px-5 py-4 sm:px-8">
      <p className="font-body text-xs text-cocoa">
        Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417
      </p>
    </footer>
  );
}

export function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <div className="flex min-h-screen flex-col bg-cream">
        <AdminHeader />
        <Suspense fallback={<div className="flex-1 flex items-center justify-center"><p className="font-body text-cocoa">Loading…</p></div>}>
          <AdminContent>{children}</AdminContent>
        </Suspense>
        <AdminFooter />
      </div>
    </AdminAuthProvider>
  );
}