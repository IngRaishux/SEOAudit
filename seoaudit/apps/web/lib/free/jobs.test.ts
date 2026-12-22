import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/repositories/freeUsageRepository', () => ({ settleCrawl: vi.fn() }));
vi.mock('@/lib/repositories/freeJobRepository', () => ({ completeFreeJob: vi.fn(), failFreeJob: vi.fn(), updateFreeJobProgress: vi.fn() }));

import type { IFreeJob } from '@/lib/models/FreeJob';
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
    const job = { result: { pages: [page], site } } as unknown as IFreeJob;
    expect(summarizePages(job)).toEqual([
      { url: page.url, statusCode: 200, title: 'T', description: 'D', h1: ['H'], wordCount: 10, canonical: page.canonical, robots: 'noindex', archiveKind: 'tag' },
    ]);
  });

  it('summarizeSite copia el resumen del CrawlResult, o null sin resultado', () => {
    expect(summarizeSite({ result: { pages: [], site } } as unknown as IFreeJob)).toEqual(site);
    expect(summarizeSite({ result: null } as unknown as IFreeJob)).toBeNull();
  });
});
