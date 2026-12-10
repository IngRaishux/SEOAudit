import { describe, expect, it } from 'vitest';
import { GENERIC_INDEX, RANK_MATH_INDEX, WORDPRESS_CORE_INDEX, YOAST_INDEX } from './__fixtures__/sitemaps';
import { classifySitemapSource } from './source';

const SITE = 'https://example.com';

describe('classifySitemapSource', () => {
  it('Yoast SEO por la marca del XML', () => {
    expect(classifySitemapSource(`${SITE}/sitemap_index.xml`, 'path', YOAST_INDEX)).toBe('yoast');
  });

  it('Rank Math por la marca del XML', () => {
    expect(classifySitemapSource(`${SITE}/sitemap_index.xml`, 'path', RANK_MATH_INDEX)).toBe('rank-math');
  });

  it('WordPress nativo por la ruta o por la hoja XSL', () => {
    expect(classifySitemapSource(`${SITE}/wp-sitemap.xml`, 'path', null)).toBe('wordpress');
    expect(classifySitemapSource(`${SITE}/mapa.xml`, 'robots', WORDPRESS_CORE_INDEX)).toBe('wordpress');
  });

  it('las marcas del plugin ganan sobre robots.txt', () => {
    expect(classifySitemapSource(`${SITE}/sitemap_index.xml`, 'robots', YOAST_INDEX)).toBe('yoast');
  });

  it('/sitemap_index.xml sin marcas es genérico; sin marcas desde robots.txt es robots', () => {
    expect(classifySitemapSource(`${SITE}/sitemap_index.xml`, 'path', GENERIC_INDEX)).toBe('generic');
    expect(classifySitemapSource(`${SITE}/mapa.xml`, 'robots', GENERIC_INDEX)).toBe('robots');
  });
});
