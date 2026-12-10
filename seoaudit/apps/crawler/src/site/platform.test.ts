import { describe, expect, it } from 'vitest';
import { NOT_WORDPRESS, WP_NO_PLUGIN, WP_RANK_MATH, WP_YOAST, WP_YOAST_MINIFIED } from './__fixtures__/platform';
import { detectPlatform, summarizeSite } from './platform';

describe('detectPlatform', () => {
  it('WordPress con Yoast SEO', () => {
    expect(detectPlatform(WP_YOAST)).toEqual({ wordpress: true, seoPlugin: 'yoast' });
  });

  it('WordPress con Rank Math', () => {
    expect(detectPlatform(WP_RANK_MATH)).toEqual({ wordpress: true, seoPlugin: 'rank-math' });
  });

  it('WordPress sin plugin SEO conocido', () => {
    expect(detectPlatform(WP_NO_PLUGIN)).toEqual({ wordpress: true, seoPlugin: null });
  });

  it('Yoast con comentarios eliminados por un plugin de caché: queda la clase del schema', () => {
    expect(detectPlatform(WP_YOAST_MINIFIED)).toEqual({ wordpress: true, seoPlugin: 'yoast' });
  });

  it('sitio no WordPress, aunque el texto mencione wp-content', () => {
    expect(detectPlatform(NOT_WORDPRESS)).toEqual({ wordpress: false, seoPlugin: null });
  });
});

describe('summarizeSite', () => {
  const url = 'https://example.com/sitemap.xml';

  it('basta una página con señales para detectar WordPress', () => {
    const pages = [{ platform: { wordpress: false, seoPlugin: null } }, { platform: { wordpress: true, seoPlugin: null } }];
    expect(summarizeSite(url, 'generic', pages)).toEqual({ sitemapUrl: url, sitemapSource: 'generic', wordpress: true, seoPlugin: null });
  });

  it('el plugin sale de las páginas y, si no, del sitemap', () => {
    expect(summarizeSite(url, 'rank-math', [{ platform: { wordpress: true, seoPlugin: 'yoast' } }]).seoPlugin).toBe('yoast');
    expect(summarizeSite(url, 'rank-math', [{}]).seoPlugin).toBe('rank-math');
    expect(summarizeSite(url, 'rank-math', [{}]).wordpress).toBe(true);
  });

  it('el sitemap nativo implica WordPress', () => {
    expect(summarizeSite('https://example.com/wp-sitemap.xml', 'wordpress', []).wordpress).toBe(true);
  });

  it('sin señales: WordPress no detectado', () => {
    expect(summarizeSite(url, 'generic', [{ platform: { wordpress: false, seoPlugin: null } }])).toMatchObject({
      wordpress: false,
      seoPlugin: null,
    });
  });
});
