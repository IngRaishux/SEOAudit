import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { getRequestLanguage } = vi.hoisted(() => ({ getRequestLanguage: vi.fn() }));
vi.mock('@/lib/i18n/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/i18n/server')>()),
  getRequestLanguage,
}));

const { default: NotFound, generateMetadata } = await import('./not-found');
const { LanguageContext } = await import('@/lib/i18n/LanguageProvider');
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

  // En inglés conserva los textos de la 404 de Next
  it.each([
    ['es', 'No se encontró esta página.'],
    ['en', 'This page could not be found.'],
  ] as const)('en %s el mensaje es "%s"', async (lang, message) => {
    getRequestLanguage.mockResolvedValue(lang);
    const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: lang }, await NotFound()));
    expect(html).toContain(`<title>404: ${message}</title>`);
    expect(html).toMatch(/<h1[^>]*>404<\/h1>/);
    expect(html).toContain(`>${message}</h2>`);
  });
});
