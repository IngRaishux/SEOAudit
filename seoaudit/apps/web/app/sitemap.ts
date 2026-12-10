import type { MetadataRoute } from 'next';
import { publishedContent } from '@/lib/content';
import { sitemapEntries } from '@/lib/seo/publicSeo';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(publishedContent());
}
