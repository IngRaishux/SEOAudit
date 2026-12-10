import { describe, expect, it, vi } from 'vitest';

vi.mock('./crawler/extract', () => ({
  extractPageSeo: vi.fn(async (url: string) => ({ url, alternates: [] })),
}));

import { crawlSite } from './index';
import { RANK_MATH_INDEX, YOAST_INDEX } from './sitemap/__fixtures__/sitemaps';

const SITE = 'https://example.com';
const child = `<urlset><url><loc>${SITE}/uno</loc></url></urlset>`;

function fakeFetch(files: Record<string, string>) {
  return vi.fn(async (url: string) =>
    files[url] === undefined ? new Response('not found', { status: 404 }) : new Response(files[url], { status: 200 })
  ) as unknown as typeof fetch;
}

describe('crawlSite: fuente del sitemap', () => {
  it('informa Yoast y descarga el sitemap raíz una sola vez (HEAD + GET)', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/sitemap_index.xml`]: YOAST_INDEX, [`${SITE}/post-sitemap.xml`]: child });
    const result = await crawlSite(SITE, { fetchImpl });
    expect(result.sitemapUrl).toBe(`${SITE}/sitemap_index.xml`);
    expect(result.sitemapSource).toBe('yoast');
    const rootCalls = vi.mocked(fetchImpl).mock.calls.filter(([url]) => url === `${SITE}/sitemap_index.xml`);
    expect(rootCalls).toHaveLength(2);
  });

  it('resume plataforma y plugin a partir de las páginas, sin peticiones adicionales', async () => {
    const { extractPageSeo } = await import('./crawler/extract');
    vi.mocked(extractPageSeo).mockImplementationOnce(async (url: string) => ({
      url,
      alternates: [],
      platform: { wordpress: true, seoPlugin: 'rank-math' },
    }) as never);
    const files = { [`${SITE}/sitemap.xml`]: child };
    const fetchImpl = fakeFetch(files);
    const result = await crawlSite(SITE, { fetchImpl });
    expect(result.site).toEqual({
      sitemapUrl: `${SITE}/sitemap.xml`,
      sitemapSource: 'generic',
      wordpress: true,
      seoPlugin: 'rank-math',
    });
    // Solo sitemaps (candidatos y el usado), robots.txt y llms.txt: ninguna petición para detectar WordPress
    const requested = vi.mocked(fetchImpl).mock.calls.map(([u]) => String(u));
    expect(requested.filter((u) => !u.includes('sitemap') && !u.endsWith('/llms.txt') && !u.endsWith('/robots.txt'))).toEqual([]);
  });

  it('informa Rank Math', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/sitemap_index.xml`]: RANK_MATH_INDEX, [`${SITE}/post-sitemap.xml`]: child });
    expect((await crawlSite(SITE, { fetchImpl })).sitemapSource).toBe('rank-math');
  });

  it('un sitemap declarado solo en robots.txt sin marcas informa robots', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/robots.txt`]: `Sitemap: ${SITE}/mapa.xml`, [`${SITE}/mapa.xml`]: child });
    expect((await crawlSite(SITE, { fetchImpl })).sitemapSource).toBe('robots');
  });
});
