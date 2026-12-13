/* eslint-disable @typescript-eslint/no-unused-vars */
import Link from 'next/link';
import { siteConfig } from '@/lib/siteConfig';

export const metadata = {
  title: 'Customers | Luxury Bakes',
  description: 'Admin dashboard customers',
};

export default function AdminCustomersPage() {
  return (
    <main className="min-h-screen bg-paper text-ink">
      <nav className="border-b border-cocoa/20 pb-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Customers
            </h1>
            <Link
              href="/admin/notifications"
              className="text-saffron hover:underline"
            >
              {siteConfig.cafe.name && (
                <span>{siteConfig.cafe.name}</span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      <section className="p-4">
        <p className="text-cocoa font-body">
          Loading…
        </p>
      </section>
    </main>
  );
}
