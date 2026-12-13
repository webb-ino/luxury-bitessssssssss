import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgress } from '@/components/layout/ScrollProgress';

// Shell for every public page: header, scroll progress bar, footer.
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <ScrollProgress />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
