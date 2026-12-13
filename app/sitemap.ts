import { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const paths = [
    '',
    'product/',
    'process/',
    'experience/',
    'about/',
    'contacts/',
    'cart/',
    'checkout/',
    'order-placed/',
    'privacy/',
  ] as const;

  return paths.map((path) => ({
    url: `${base}/${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));
}
