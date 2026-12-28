import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { getRequestLanguage } = vi.hoisted(() => ({ getRequestLanguage: vi.fn() }));
vi.mock('@/lib/i18n/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/i18n/server')>()),
  getRequestLanguage,
}));

const { default: NotFound, generateMetadata } = await import('./not-found');
const { translations } = await import('@/lib/i18n/ui');

describe('página 404', () => {
  it.each([
    ['es', '/opengraph-image'],
    ['en', '/en/opengraph-image'],
  ] as const)('en %s: imagen %s y alt en su idioma', async (lang, url) => {
    getRequestLanguage.mockResolvedValue(lang);
    const { openGraph } = await generateMetadata();
    expect(openGraph?.images).toEqual([
      { url, alt: translations[lang].home.ogImage.alt, width: 1200, height: 630 },
    ]);
  });

  it('conserva los textos de la 404 de Next', () => {
    const html = renderToStaticMarkup(createElement(NotFound));
    expect(html).toContain('<title>404: This page could not be found.</title>');
    expect(html).toMatch(/<h1[^>]*>404<\/h1>/);
    expect(html).toMatch(/<h2[^>]*>This page could not be found\.<\/h2>/);
  });
});
