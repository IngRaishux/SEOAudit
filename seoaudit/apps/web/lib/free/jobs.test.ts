import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/repositories/freeUsageRepository', () => ({ settleCrawl: vi.fn() }));

import type { Job } from '@/lib/jobStore';
import { summarizePages, summarizeSite } from './jobs';

const page = {
  url: 'https://ejemplo.com/tag/seo/',
  statusCode: 200,
  title: 'T',
  description: 'D',
  canonical: 'https://ejemplo.com/tag/seo/',
  robots: 'noindex',
  h1: ['H'],
  wordCount: 10,
};
const site = { sitemapUrl: 'https://ejemplo.com/wp-sitemap.xml', sitemapSource: 'wordpress', wordpress: true, seoPlugin: null };

describe('jobs: resúmenes del análisis gratuito', () => {
  it('summarizePages lleva canonical, robots y tipo de archivo desde PageSeo', () => {
    const job = { result: { pages: [page], site } } as unknown as Job;
    expect(summarizePages(job)).toEqual([
      { url: page.url, statusCode: 200, title: 'T', description: 'D', h1: ['H'], wordCount: 10, canonical: page.canonical, robots: 'noindex', archiveKind: 'tag' },
    ]);
  });

  it('summarizeSite copia el resumen del CrawlResult, o null sin resultado', () => {
    expect(summarizeSite({ result: { pages: [], site } } as unknown as Job)).toEqual(site);
    expect(summarizeSite({ result: null } as unknown as Job)).toBeNull();
  });
});
