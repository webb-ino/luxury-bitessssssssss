import type { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';
import { AdminLayoutClient } from './AdminLayoutClient';

export const metadata: Metadata = {
  title: {
    default: `Admin · ${siteConfig.cafe.name}`,
    template: `%s · Admin · ${siteConfig.cafe.name}`,
  },
  robots: 'noindex, nofollow',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}