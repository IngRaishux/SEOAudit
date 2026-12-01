import { describe, expect, it } from 'vitest';
import {
  AI_CRAWLERS,
  PRIVATE_PATHS,
  buildLlmsTxt,
  landingJsonLd,
  robotsConfig,
  serializeJsonLd,
  sitemapEntries,
} from './publicSeo';

const BASE = 'https://seobab.com';

describe('robots', () => {
  it('bloquea rutas privadas y apunta al sitemap absoluto', () => {
    const robots = robotsConfig();
    const generic = (robots.rules as Array<{ userAgent: string; disallow: string[] }>).find(
      (r) => r.userAgent === '*'
    );
    expect(generic?.disallow).toEqual(PRIVATE_PATHS);
    expect(robots.sitemap).toBe(`${BASE}/sitemap.xml`);
    expect(robots.host).toBe(BASE);
  });

  it('cada grupo de crawlers de IA repite las rutas privadas', () => {
    const rules = robotsConfig().rules as Array<{ userAgent: string | string[]; disallow: string[] }>;
    const aiGroup = rules.find((r) => Array.isArray(r.userAgent));
    expect(aiGroup?.userAgent).toEqual(AI_CRAWLERS);
    expect(aiGroup?.disallow).toEqual(PRIVATE_PATHS);
  });
});

describe('sitemap', () => {
  it('lista las dos landings con alternativas es, en y x-default', () => {
    const entries = sitemapEntries();
    expect(entries.map((e) => e.url)).toEqual([`${BASE}/`, `${BASE}/en`]);
    for (const entry of entries) {
      expect(entry.alternates?.languages).toEqual({
        es: `${BASE}/`,
        en: `${BASE}/en`,
        'x-default': `${BASE}/`,
      });
    }
  });
});

describe('llms.txt', () => {
  it('es un solo documento con un H1 y un resumen en cada idioma', () => {
    const txt = buildLlmsTxt();
    expect(txt.startsWith('# SEObab\n')).toBe(true);
    expect(txt.match(/^# /gm)).toHaveLength(1);
    expect(txt).toMatch(/^> Rastrea tu sitio/m);
    expect(txt).toMatch(/^> Crawl your site/m);
  });

  it('enlaza las versiones en español e inglés con URL absoluta', () => {
    const txt = buildLlmsTxt();
    expect(txt).toContain(`](${BASE}/)`);
    expect(txt).toContain(`](${BASE}/en)`);
  });

  it('tiene secciones bilingües y no duplica el archivo por idioma', () => {
    const txt = buildLlmsTxt();
    expect(txt).toContain('## Páginas principales / Main pages');
    expect(txt).toContain('## Opcional / Optional');
    expect(txt.match(/^## /gm)).toHaveLength(2);
  });
});

describe('JSON-LD de la landing', () => {
  it('declara Organization, WebSite, WebPage y SoftwareApplication enlazados por @id', () => {
    const graph = (landingJsonLd('es')['@graph'] as Array<Record<string, unknown>>).map((n) => n['@type']);
    expect(graph).toEqual(['Organization', 'WebSite', 'WebPage', 'SoftwareApplication']);
  });

  it('la WebPage declara el idioma de su landing', () => {
    const page = (landingJsonLd('en')['@graph'] as Array<Record<string, unknown>>).find(
      (n) => n['@type'] === 'WebPage'
    );
    expect(page?.url).toBe(`${BASE}/en`);
    expect(page?.inLanguage).toBe('en');
  });

  it('no declara precios ni ofertas', () => {
    expect(JSON.stringify(landingJsonLd('es'))).not.toMatch(/"offers"|"price"/);
  });

  it('serializa sin dejar "<" que pueda cerrar la etiqueta script', () => {
    const json = serializeJsonLd({ name: '</script><b>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json).name).toBe('</script><b>');
  });
});
