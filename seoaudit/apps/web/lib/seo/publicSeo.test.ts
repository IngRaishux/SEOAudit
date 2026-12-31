import { describe, expect, it, vi } from 'vitest';
import { entry } from '@/lib/content/fixtures';

// El módulo generado no existe en los tests: la página de contacto solo está publicada en inglés
vi.mock('content-collections', async () => {
  const { entry } = await import('@/lib/content/fixtures');
  return { allPageIndices: [entry('page', 'en', 'contact')], allPostIndices: [], allToolIndices: [] };
});

const {
  AI_CRAWLERS,
  PRIVATE_PATHS,
  agencyJsonLd,
  buildLlmsTxt,
  contentJsonLd,
  publicRoutes,
  landingJsonLd,
  robotsConfig,
  serializeJsonLd,
  sitemapEntries,
} = await import('./publicSeo');
const { publishedContent } = await import('@/lib/content/entries');
const { FIXTURE_ENTRIES } = await import('@/lib/content/fixtures');
const { agencyFaqItems } = await import('@/lib/agencies/faq');
const { getServerTranslations } = await import('@/lib/i18n/server');

/** Lo que ve producción: el borrador del fixture queda fuera. */
const PUBLISHED = publishedContent(FIXTURE_ENTRIES, { env: 'production' });
/** Solo el contenido de la fase 1 (en español, sin traducciones). */
const PHASE1 = PUBLISHED.filter((e) => e.lang === 'es').map((e) => ({ ...e, translation: undefined }));

const BASE = 'https://seobab.com';

describe('robots', () => {
  it('bloquea rutas privadas y apunta al sitemap absoluto', () => {
    const robots = robotsConfig();
    const generic = (robots.rules as Array<{ userAgent: string; disallow: string[] }>).find(
      (r) => r.userAgent === '*'
    );
    expect(generic?.disallow).toEqual(PRIVATE_PATHS);
    expect(robots.sitemap).toBe(`${BASE}/sitemap.xml`);
  });

  it('no declara Host, que Google ignora', () => {
    expect(robotsConfig()).not.toHaveProperty('host');
  });

  it('cada grupo de crawlers de IA repite las rutas privadas', () => {
    const rules = robotsConfig().rules as Array<{ userAgent: string | string[]; disallow: string[] }>;
    const aiGroup = rules.find((r) => Array.isArray(r.userAgent));
    expect(aiGroup?.userAgent).toEqual(AI_CRAWLERS);
    expect(aiGroup?.disallow).toEqual(PRIVATE_PATHS);
  });
});

describe('robots y contenido', () => {
  it('ninguna regla Disallow cubre el blog ni el contenido publicado (comparación por prefijo, como robots.txt)', () => {
    const rules = robotsConfig().rules as Array<{ disallow: string[] }>;
    const paths = publicRoutes(PUBLISHED).map((r) => r.path).concat(['/blog', '/en/blog']);
    for (const rule of rules) {
      for (const path of paths) {
        expect(rule.disallow.some((d) => path.startsWith(d)), path).toBe(false);
      }
    }
  });
});

describe('sitemap', () => {
  it('sin contenido, lista las dos landings y la página para agencias en cada idioma', () => {
    expect(sitemapEntries([]).map((e) => e.url)).toEqual([BASE, `${BASE}/en`, `${BASE}/agencias`, `${BASE}/en/agencies`]);
  });

  it('la página para agencias declara prioridad, frecuencia y las mismas alternativas en los dos idiomas', () => {
    for (const entry of sitemapEntries([]).slice(2)) {
      expect(entry).toMatchObject({ priority: 0.9, changeFrequency: 'monthly' });
      expect(entry.alternates?.languages).toEqual({
        es: `${BASE}/agencias`,
        en: `${BASE}/en/agencies`,
        'x-default': `${BASE}/agencias`,
      });
    }
  });

  it('las dos landings declaran alternativas es, en y x-default', () => {
    for (const entry of sitemapEntries([]).slice(0, 2)) {
      expect(entry.alternates?.languages).toEqual({
        es: BASE,
        en: `${BASE}/en`,
        'x-default': BASE,
      });
    }
  });
});

describe('sitemap con contenido', () => {
  it('contiene las URLs de la fase 1 y el contenido solo en español no declara alternativas', () => {
    const entries = sitemapEntries(PHASE1);
    expect(entries.map((e) => e.url).sort()).toEqual(
      [
        BASE,
        `${BASE}/en`,
        `${BASE}/agencias`,
        `${BASE}/en/agencies`,
        `${BASE}/auditoria-seo-gratis`,
        `${BASE}/auditoria-seo-wordpress`,
        `${BASE}/blog`,
        `${BASE}/blog/cuanto-cuesta-auditoria-seo-mexico`,
      ].sort()
    );
    for (const e of entries.filter((x) => !['/', '/en', '/agencias', '/en/agencies'].includes(new URL(x.url).pathname))) {
      expect(e.alternates).toBeUndefined();
    }
  });

  it('declara lastModified con la fecha de actualización o de publicación', () => {
    const entries = sitemapEntries(PHASE1);
    const article = entries.find((e) => e.url.endsWith('/cuanto-cuesta-auditoria-seo-mexico'));
    expect(article?.lastModified).toBe('2026-12-08');
    expect(entries.find((e) => e.url === `${BASE}/blog`)?.lastModified).toBe('2026-12-08');
    expect(entries.find((e) => e.url.endsWith('/auditoria-seo-wordpress'))?.lastModified).toBe('2026-12-01');
  });

  it('sin artículos en inglés, /en/blog no aparece', () => {
    expect(sitemapEntries(PHASE1).some((e) => e.url.endsWith('/en/blog'))).toBe(false);
  });

  it('un par traducido declara sus alternativas en ambas entradas', () => {
    const entries = sitemapEntries(PUBLISHED);
    const languages = {
      es: `${BASE}/auditoria-seo-gratis`,
      en: `${BASE}/en/free-seo-audit`,
      'x-default': `${BASE}/auditoria-seo-gratis`,
    };
    expect(entries.find((e) => e.url === languages.es)?.alternates?.languages).toEqual(languages);
    expect(entries.find((e) => e.url === languages.en)?.alternates?.languages).toEqual(languages);
    expect(entries.some((e) => e.url.endsWith('/en/blog'))).toBe(true);
  });

  it('nunca incluye borradores en producción', () => {
    expect(publicRoutes(PUBLISHED).some((r) => r.path.endsWith('/borrador'))).toBe(false);
  });

  it('una página noindex no aparece en el sitemap ni en llms.txt', () => {
    const content = [entry('page', 'es', 'politica-de-privacidad', { noindex: true })];
    expect(sitemapEntries(content)).toEqual(sitemapEntries([]));
    expect(buildLlmsTxt(content)).toBe(buildLlmsTxt([]));
  });
});

describe('llms.txt', () => {
  it('lista el contenido publicado con su URL canónica y descripción', () => {
    const txt = buildLlmsTxt(PHASE1);
    expect(txt).toContain('## Contenido / Content');
    expect(txt).toContain(`(${BASE}/auditoria-seo-gratis): Descripción auditoria-seo-gratis`);
    expect(txt).toContain(`(${BASE}/auditoria-seo-wordpress)`);
    expect(txt).toContain(`(${BASE}/blog/cuanto-cuesta-auditoria-seo-mexico)`);
    expect(txt.indexOf('## Contenido')).toBeLessThan(txt.indexOf('## Opcional'));
  });

  it('es un solo documento con un H1 y un resumen en cada idioma', () => {
    const txt = buildLlmsTxt([]);
    expect(txt.startsWith('# SEObab\n')).toBe(true);
    expect(txt.match(/^# /gm)).toHaveLength(1);
    expect(txt).toMatch(/^> Rastrea tu sitio/m);
    expect(txt).toMatch(/^> Crawl your site/m);
  });

  it('enlaza las versiones en español e inglés con URL absoluta', () => {
    const txt = buildLlmsTxt([]);
    expect(txt).toContain(`](${BASE})`);
    expect(txt).not.toContain(`${BASE}/)`);
    expect(txt).toContain(`](${BASE}/en)`);
    expect(txt).toContain(`](${BASE}/agencias)`);
    expect(txt).toContain(`](${BASE}/en/agencies)`);
  });

  it('tiene secciones bilingües y no duplica el archivo por idioma', () => {
    const txt = buildLlmsTxt([]);
    expect(txt).toContain('## Páginas principales / Main pages');
    expect(txt).toContain('## Opcional / Optional');
    expect(txt.match(/^## /gm)).toHaveLength(2);
  });
});

describe('herramientas en sitemap y llms.txt', () => {
  const TOOLS = [
    entry('tool', 'es', 'simulador-serp', { tool: 'serp-simulator', translation: 'serp-simulator', updatedAt: '2026-12-20' }),
    entry('tool', 'en', 'serp-simulator', { tool: 'serp-simulator', translation: 'simulador-serp' }),
    entry('tool', 'es', 'generador-llms-txt', { tool: 'llms-txt', draft: true }),
  ];
  const PUBLISHED_TOOLS = publishedContent(TOOLS, { env: 'production' });

  it('incluye los dos índices y las herramientas publicadas con sus alternativas, sin borradores', () => {
    const entries = sitemapEntries(PUBLISHED_TOOLS);
    const urls = entries.map((e) => e.url);
    expect(urls).toEqual(expect.arrayContaining([`${BASE}/herramientas`, `${BASE}/en/tools`, `${BASE}/herramientas/simulador-serp`, `${BASE}/en/tools/serp-simulator`]));
    expect(urls.some((u) => u.includes('generador-llms-txt'))).toBe(false);
    const tool = entries.find((e) => e.url === `${BASE}/herramientas/simulador-serp`);
    expect(tool?.priority).toBe(0.8);
    expect(tool?.alternates?.languages).toEqual({
      es: `${BASE}/herramientas/simulador-serp`,
      en: `${BASE}/en/tools/serp-simulator`,
      'x-default': `${BASE}/herramientas/simulador-serp`,
    });
    const index = entries.find((e) => e.url === `${BASE}/herramientas`);
    expect(index?.lastModified).toBe('2026-12-20');
    expect(index?.alternates?.languages).toMatchObject({ en: `${BASE}/en/tools` });
  });

  it('sin herramientas publicadas en un idioma, su índice no aparece', () => {
    const urls = sitemapEntries(PUBLISHED_TOOLS.filter((e) => e.lang === 'es')).map((e) => e.url);
    expect(urls).toContain(`${BASE}/herramientas`);
    expect(urls).not.toContain(`${BASE}/en/tools`);
  });

  it('llms.txt tiene una sección de herramientas con las publicadas y sin borradores', () => {
    const txt = buildLlmsTxt(PUBLISHED_TOOLS);
    expect(txt).toContain('## Herramientas / Tools');
    expect(txt).toContain(`](${BASE}/herramientas):`);
    expect(txt).toContain(`(${BASE}/herramientas/simulador-serp): Descripción simulador-serp`);
    expect(txt).toContain(`(${BASE}/en/tools/serp-simulator)`);
    expect(txt).not.toContain('generador-llms-txt');
    expect(txt).not.toContain('## Contenido');
  });

  it('sin herramientas no hay sección de herramientas', () => {
    expect(buildLlmsTxt([])).not.toContain('Herramientas');
  });
});

describe('JSON-LD de una herramienta', () => {
  it('declara WebApplication gratuita sin offers y BreadcrumbList Inicio > Herramientas > herramienta', async () => {
    const { toolJsonLd } = await import('./publicSeo');
    const graph = toolJsonLd(entry('tool', 'en', 'serp-simulator', { tool: 'serp-simulator', navTitle: 'SERP simulator' }))['@graph'] as Record<string, unknown>[];
    const app = graph.find((n) => n['@type'] === 'WebApplication');
    expect(app).toMatchObject({ applicationCategory: 'SEOTool', isAccessibleForFree: true, name: 'SERP simulator' });
    expect(app).not.toHaveProperty('offers');
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList')?.itemListElement as { name: string; item: string }[];
    expect(crumbs.map((c) => c.name)).toEqual(['Home', 'Tools', 'SERP simulator']);
    expect(crumbs[1].item).toBe(`${BASE}/en/tools`);
    expect(graph.some((n) => n['@type'] === 'FAQPage')).toBe(false);
  });
});

describe('JSON-LD del contenido', () => {
  const graphOf = (data: Record<string, unknown>) => data['@graph'] as Array<Record<string, unknown>>;

  it('artículo: Article con fechas, idioma y editor, más BreadcrumbList Inicio > Blog > artículo', () => {
    const post = PHASE1.find((e) => e.kind === 'post')!;
    const graph = graphOf(contentJsonLd(post));
    const article = graph.find((n) => n['@type'] === 'Article')!;
    expect(article).toMatchObject({
      headline: post.title,
      datePublished: '2026-12-05',
      dateModified: '2026-12-08',
      inLanguage: 'es',
      publisher: { '@id': `${BASE}/#organization` },
      author: { '@id': `${BASE}/#organization` },
      isPartOf: { '@id': `${BASE}/#website` },
    });
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList')!.itemListElement as Array<Record<string, unknown>>;
    expect(crumbs.map((c) => c.name)).toEqual(['Inicio', 'Blog', post.title]);
    expect(crumbs[2].item).toBe(`${BASE}/blog/cuanto-cuesta-auditoria-seo-mexico`);
  });

  it('página de contenido: WebPage enlazada a Organization y WebSite', () => {
    const graph = graphOf(contentJsonLd(entry('page', 'es', 'auditoria-seo-gratis')));
    expect(graph.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
    expect(graph[2]).toMatchObject({ url: `${BASE}/auditoria-seo-gratis`, isPartOf: { '@id': `${BASE}/#website` } });
  });

  it('autor con nombre: Person', () => {
    const graph = graphOf(contentJsonLd(entry('post', 'es', 'x', { author: 'Ana López' })));
    expect(graph.find((n) => n['@type'] === 'Article')?.author).toEqual({ '@type': 'Person', name: 'Ana López' });
  });
});

describe('JSON-LD de la página para agencias', () => {
  it.each([
    ['es', '/agencias', ['Inicio', 'Para agencias']],
    ['en', '/en/agencies', ['Home', 'For agencies']],
  ] as const)('en %s: WebPage con su ruta de navegación y sin ofertas', (lang, path, names) => {
    const data = agencyJsonLd(lang);
    const graph = data['@graph'] as Array<Record<string, unknown>>;
    expect(graph.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList', 'FAQPage']);
    expect(graph[2]).toMatchObject({
      url: `${BASE}${path}`,
      inLanguage: lang,
      isPartOf: { '@id': `${BASE}/#website` },
      publisher: { '@id': `${BASE}/#organization` },
      breadcrumb: { '@id': graph[3]['@id'] },
    });
    const crumbs = graph[3].itemListElement as Array<Record<string, unknown>>;
    expect(crumbs.map((c) => c.name)).toEqual(names);
    expect(crumbs[1].item).toBe(`${BASE}${path}`);
    expect(JSON.stringify(data)).not.toMatch(/"offers"|"price"/);
  });
});

describe('JSON-LD de la landing', () => {
  it('declara Organization, WebSite, WebPage y SoftwareApplication enlazados por @id', () => {
    const graph = (landingJsonLd('es')['@graph'] as Array<Record<string, unknown>>).map((n) => n['@type']);
    expect(graph).toEqual(['Organization', 'WebSite', 'WebPage', 'SoftwareApplication', 'FAQPage']);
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

describe('URL de la portada', () => {
  it('se escribe sin barra final en el sitemap, llms.txt y el JSON-LD', () => {
    const outputs = [
      JSON.stringify(sitemapEntries(PUBLISHED)),
      buildLlmsTxt(PUBLISHED),
      JSON.stringify(landingJsonLd('es')),
      JSON.stringify(landingJsonLd('en')),
      JSON.stringify(agencyJsonLd('es')),
      JSON.stringify(contentJsonLd(PHASE1[0])),
    ];
    for (const output of outputs) {
      expect(output).not.toMatch(/https:\/\/seobab\.com\/(?=["\s)]|$)/);
    }
  });

  it('la landing en español apunta a la portada sin barra en todos sus nodos', () => {
    const graph = landingJsonLd('es')['@graph'] as Array<Record<string, unknown>>;
    for (const type of ['Organization', 'WebSite', 'WebPage', 'SoftwareApplication']) {
      expect(graph.find((n) => n['@type'] === type)?.url, type).toBe(BASE);
    }
  });
});

describe('Organization', () => {
  const organizationOf = (data: Record<string, unknown>) =>
    (data['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'Organization')!;

  it('declara el logo y el contacto con la página de contacto del idioma', () => {
    expect(organizationOf(landingJsonLd('en'))).toMatchObject({
      logo: `${BASE}/brand/seobab-logo.svg`,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'contactus@seobab.com',
        availableLanguage: ['es', 'en'],
        url: `${BASE}/en/contact`,
      },
    });
  });

  it('sin página de contacto en el idioma, conserva el correo y no declara url', () => {
    const contact = organizationOf(agencyJsonLd('es')).contactPoint as Record<string, unknown>;
    expect(contact.email).toBe('contactus@seobab.com');
    expect(contact).not.toHaveProperty('url');
  });

  it('ninguna salida declara sameAs, ofertas, precios ni valoraciones', () => {
    const outputs = [
      landingJsonLd('es'),
      landingJsonLd('en'),
      agencyJsonLd('es'),
      agencyJsonLd('en'),
      ...PUBLISHED.map(contentJsonLd),
    ];
    for (const output of outputs) {
      expect(JSON.stringify(output)).not.toMatch(/"sameAs"|"offers"|"price"|"aggregateRating"/);
    }
  });
});

describe('FAQPage', () => {
  const faqOf = (data: Record<string, unknown>) => {
    const node = (data['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'FAQPage')!;
    return node.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  };

  it.each(['es', 'en'] as const)('landing en %s: las mismas preguntas y respuestas que se muestran', (lang) => {
    const visible = getServerTranslations(lang).home.faq.items;
    const questions = faqOf(landingJsonLd(lang));
    expect(questions).toHaveLength(visible.length);
    expect(questions.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(visible.map((i) => [i.q, i.a]));
  });

  it.each(['es', 'en'] as const)('agencias en %s: respuestas con los roles resueltos', (lang) => {
    const visible = agencyFaqItems(lang);
    const questions = faqOf(agencyJsonLd(lang));
    expect(questions).toHaveLength(getServerTranslations(lang).agencies.faq.items.length);
    expect(questions.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(visible.map((i) => [i.q, i.a]));
    expect(JSON.stringify(questions)).not.toContain('{{');
    const { editor, viewer } = getServerTranslations(lang).team.roles;
    expect(questions.some((q) => q.acceptedAnswer.text.includes(editor) && q.acceptedAnswer.text.includes(viewer))).toBe(true);
  });
});
