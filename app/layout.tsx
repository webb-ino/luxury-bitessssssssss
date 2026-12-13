import type { Metadata } from 'next';
import { Fraunces, Mukta } from 'next/font/google';
import { siteConfig } from '@/lib/siteConfig';
import { I18nProvider } from '@/lib/i18n';
import { CartProvider } from '@/lib/cart-context';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const mukta = Mukta({
  subsets: ['latin', 'devanagari'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-mukta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.cafe.name} | Bakery in ${siteConfig.cafe.city}`,
    template: `%s | ${siteConfig.cafe.name}`,
  },
  description: siteConfig.cafe.tagline.en,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${mukta.variable}`}>
      <body>
        <I18nProvider>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
