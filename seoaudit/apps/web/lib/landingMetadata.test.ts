import { describe, expect, it } from 'vitest';
import { agencyMetadata, fallbackOpenGraph, landingMetadata, pageMetadata } from './landingMetadata';

const ALTERNATES = { es: '/', en: '/en', 'x-default': '/' };

describe('landingMetadata', () => {
  it('landing en español: canónica propia, alternativas y textos en español', () => {
    const meta = landingMetadata('es');
    expect(meta.alternates?.canonical).toBe('/');
    expect(meta.alternates?.languages).toEqual(ALTERNATES);
    expect(meta.title).toEqual({ absolute: 'Auditoría SEO y GEO con IA para tu sitio web · SEObab' });
    expect(meta.description).toMatch(/^Rastrea tu sitio/);
    expect(meta.openGraph).toMatchObject({ siteName: 'SEObab', locale: 'es_MX', url: '/' });
  });

  it('landing en inglés: canónica propia, las mismas alternativas y textos en inglés', () => {
    const meta = landingMetadata('en');
    expect(meta.alternates?.canonical).toBe('/en');
    expect(meta.alternates?.languages).toEqual(ALTERNATES);
    expect(meta.title).toEqual({ absolute: 'AI-Powered SEO and GEO Audit Tool for Websites · SEObab' });
    expect(meta.description).toMatch(/^Crawl your website/);
    expect(meta.openGraph).toMatchObject({ siteName: 'SEObab', locale: 'en_US', url: '/en' });
  });
});

describe('fallbackOpenGraph', () => {
  it.each(['es', 'en'] as const)('en %s: la misma imagen y el mismo alt que la landing', (lang) => {
    expect(fallbackOpenGraph(lang)).toMatchObject({ siteName: 'SEObab', type: 'website' });
    expect(fallbackOpenGraph(lang).images).toEqual(landingMetadata(lang).openGraph?.images);
  });
});

describe('agencyMetadata', () => {
  it.each([['es', '/agencias'], ['en', '/en/agencies']] as const)('en %s: canonical %s y alternativas recíprocas', (lang, path) => {
    const meta = agencyMetadata(lang);
    expect(meta.alternates).toEqual({
      canonical: path,
      languages: { es: '/agencias', en: '/en/agencies', 'x-default': '/agencias' },
    });
  });
});

describe('pageMetadata', () => {
  it('contenido sin traducción: canonical propia y sin hreflang', () => {
    const meta = pageMetadata({ title: 'Auditoría SEO gratis', description: 'D', path: '/auditoria-seo-gratis', lang: 'es' });
    expect(meta.alternates).toEqual({ canonical: '/auditoria-seo-gratis' });
    expect(meta.title).toBe('Auditoría SEO gratis');
    expect(meta.openGraph).toMatchObject({ type: 'website', locale: 'es_MX', url: '/auditoria-seo-gratis' });
    expect(meta.robots).toBeUndefined();
  });

  it('página traducida: es, en y x-default recíprocos', () => {
    const alternates = { es: '/auditoria-seo-gratis', en: '/en/free-seo-audit' };
    const es = pageMetadata({ title: 'T', description: 'D', path: alternates.es, lang: 'es', alternates });
    const en = pageMetadata({ title: 'T', description: 'D', path: alternates.en, lang: 'en', alternates });
    const languages = { es: '/auditoria-seo-gratis', en: '/en/free-seo-audit', 'x-default': '/auditoria-seo-gratis' };
    expect(es.alternates?.languages).toEqual(languages);
    expect(en.alternates?.languages).toEqual(languages);
    expect(en.alternates?.canonical).toBe('/en/free-seo-audit');
    expect(en.openGraph).toMatchObject({ locale: 'en_US' });
  });

  it('artículo: Open Graph de tipo article con fechas', () => {
    const meta = pageMetadata({
      title: 'Cuánto cuesta',
      description: 'D',
      path: '/blog/cuanto-cuesta-auditoria-seo-mexico',
      lang: 'es',
      article: { publishedTime: '2026-12-05', modifiedTime: '2026-12-08' },
    });
    expect(meta.openGraph).toMatchObject({
      type: 'article',
      locale: 'es_MX',
      publishedTime: '2026-12-05',
      modifiedTime: '2026-12-08',
      siteName: 'SEObab',
    });
  });

  it('borrador: noindex', () => {
    const meta = pageMetadata({ title: 'T', description: 'D', path: '/blog/x', lang: 'es', noindex: true });
    expect(meta.robots).toEqual({ index: false, follow: true });
  });
});
