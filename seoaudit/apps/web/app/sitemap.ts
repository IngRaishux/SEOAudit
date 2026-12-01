import type { MetadataRoute } from 'next';
import { sitemapEntries } from '@/lib/seo/publicSeo';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries();
}
