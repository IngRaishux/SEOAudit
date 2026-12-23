import type { MetadataRoute } from 'next';
import { AGENCY_PATHS, agencyPath } from '@/lib/agencies/paths';
import { BRAND_NAME, siteUrl } from '@/lib/brand';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import {
  blogIndexPath,
  canonicalFor,
  contentPath,
  translationOf,
  type ContentEntry,
} from '@/lib/content/entries';
import { PRIVATE_PATHS } from './privatePaths';

/**
 * SEO técnico del sitio público de SEObab: robots.txt, sitemap.xml, llms.txt y JSON-LD.
 * Todo sale de la URL base (`siteUrl()`) y de los textos de i18n: no hay datos duplicados.
 */

export const LANDING_LANGUAGES: Language[] = ['es', 'en'];

export { PRIVATE_PATHS } from './privatePaths';

/**
 * Crawlers de IA que responden preguntas con fuentes web. SEObab existe para que los buscadores
 * con IA citen a sus clientes, así que se declaran explícitamente. Entrenamiento y búsqueda son
 * bots distintos: si se quiere bloquear el entrenamiento, quitar GPTBot, ClaudeBot o Google-Extended.
 */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
];

function absolute(path: string): string {
  return new URL(path, siteUrl()).href;
}

export function robotsConfig(): MetadataRoute.Robots {
  const origin = siteUrl().origin;
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}

/** URL pública que entra en el sitemap. Las alternativas solo existen si hay traducción. */
export interface PublicRoute {
  path: string;
  lang: Language;
  lastModified?: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
  alternates?: Record<Language, string>;
}

/** Última fecha de un contenido: la de actualización o, si no hay, la de publicación. */
function lastModifiedOf(entry: Pick<ContentEntry, 'publishedAt' | 'updatedAt'>): string {
  return entry.updatedAt ?? entry.publishedAt;
}

/**
 * Todas las URLs públicas indexables: las dos landings, la página para agencias en los dos
 * idiomas, el índice del blog de cada idioma que
 * tenga artículos y el contenido publicado. `content` debe venir ya filtrado por
 * `publishedContent()`, así un borrador nunca aparece ni como traducción.
 */
export function publicRoutes(content: readonly ContentEntry[]): PublicRoute[] {
  const landingAlternates = { es: landingPath('es'), en: landingPath('en') };
  const routes: PublicRoute[] = LANDING_LANGUAGES.map((lang) => ({
    path: landingPath(lang),
    lang,
    changeFrequency: 'weekly',
    priority: lang === 'es' ? 1 : 0.8,
    alternates: landingAlternates,
  }));

  for (const lang of LANDING_LANGUAGES) {
    routes.push({ path: agencyPath(lang), lang, changeFrequency: 'monthly', priority: 0.9, alternates: AGENCY_PATHS });
  }

  const blogLanguages = LANDING_LANGUAGES.filter((lang) => content.some((e) => e.kind === 'post' && e.lang === lang));
  for (const lang of blogLanguages) {
    const posts = content.filter((e) => e.kind === 'post' && e.lang === lang);
    routes.push({
      path: blogIndexPath(lang),
      lang,
      lastModified: posts.map(lastModifiedOf).sort().at(-1),
      changeFrequency: 'weekly',
      priority: 0.7,
      ...(blogLanguages.length === 2 && { alternates: { es: blogIndexPath('es'), en: blogIndexPath('en') } }),
    });
  }

  for (const entry of content.filter((e) => !e.noindex)) {
    // `content` ya está filtrado: sin entorno, translationOf no vuelve a descartar borradores
    const translation = translationOf(content, entry, undefined);
    routes.push({
      path: contentPath(entry),
      lang: entry.lang,
      lastModified: lastModifiedOf(entry),
      changeFrequency: entry.kind === 'page' ? 'weekly' : 'monthly',
      priority: entry.kind === 'page' ? 0.9 : 0.6,
      ...(translation && {
        alternates: entry.lang === 'es'
          ? { es: contentPath(entry), en: contentPath(translation) }
          : { es: contentPath(translation), en: contentPath(entry) },
      }),
    });
  }
  return routes;
}

export function sitemapEntries(content: readonly ContentEntry[]): MetadataRoute.Sitemap {
  return publicRoutes(content).map((route) => ({
    url: absolute(route.path),
    ...(route.lastModified && { lastModified: route.lastModified }),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    ...(route.alternates && {
      alternates: {
        languages: {
          es: absolute(route.alternates.es),
          en: absolute(route.alternates.en),
          'x-default': absolute(route.alternates.es),
        },
      },
    }),
  }));
}

/**
 * Archivo llms.txt (https://llmsfile.org) en un solo documento bilingüe: español e inglés en el
 * mismo H1, el resumen y las secciones. Cada enlace indica su idioma en el texto del enlace.
 */
export function buildLlmsTxt(content: readonly ContentEntry[] = []): string {
  const es = getServerTranslations('es').home.meta;
  const en = getServerTranslations('en').home.meta;
  const esHome = absolute(landingPath('es'));
  const enHome = absolute(landingPath('en'));
  const agencies = { es: getServerTranslations('es').agencies.meta, en: getServerTranslations('en').agencies.meta };
  const registerUrl = absolute('/register');

  return [
    `# ${BRAND_NAME}`,
    '',
    `> ${es.summary}`,
    `> ${en.summary}`,
    '',
    `${BRAND_NAME} es una herramienta de auditoría SEO y GEO. Rastrea un sitio, detecta problemas de SEO, genera sugerencias con IA y prepara datos estructurados (JSON-LD) y un archivo llms.txt para los buscadores con IA.`,
    `${BRAND_NAME} is an SEO and GEO audit tool. It crawls a site, finds SEO issues, generates AI suggestions, and prepares structured data (JSON-LD) and an llms.txt file for AI search engines.`,
    '',
    '## Páginas principales / Main pages',
    '',
    `- [${BRAND_NAME} (Español)](${esHome}): Página principal en español: qué hace SEObab y sus funciones.`,
    `- [${BRAND_NAME} (English)](${enHome}): Home page in English: what SEObab does and its main features.`,
    `- [${agencies.es.title} (Español)](${absolute(agencyPath('es'))}): ${agencies.es.description}`,
    `- [${agencies.en.title} (English)](${absolute(agencyPath('en'))}): ${agencies.en.description}`,
    '',
    ...contentLlmsSection(content),
    '## Opcional / Optional',
    '',
    `- [Crear cuenta / Create account](${registerUrl}): Alta de cuenta para empezar a rastrear un sitio. / Create an account to start crawling a site.`,
    '',
  ].join('\n');
}

/** Sección de llms.txt con el contenido publicado (páginas primero, luego artículos). */
function contentLlmsSection(content: readonly ContentEntry[]): string[] {
  const indexable = content.filter((e) => !e.noindex);
  if (indexable.length === 0) return [];
  const ordered = indexable.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'page' ? -1 : 1));
  const lines = ordered.map((entry) => {
    const language = entry.lang === 'es' ? 'Español' : 'English';
    return `- [${entry.title} (${language})](${canonicalFor(entry)}): ${entry.description}`;
  });
  return ['## Contenido / Content', '', ...lines, ''];
}

/**
 * JSON-LD de una landing: Organization, WebSite, WebPage y SoftwareApplication enlazados por
 * `@id`. No declara precios ni oferta porque el sitio no los publica en datos estructurados.
 */
export function landingJsonLd(lang: Language): Record<string, unknown> {
  const { home } = getServerTranslations(lang);
  const origin = siteUrl().origin;
  const homeUrl = absolute(landingPath(lang));
  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const applicationId = `${origin}/#application`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...siteNodes(),
      {
        '@type': 'WebPage',
        '@id': `${homeUrl}#webpage`,
        url: homeUrl,
        name: home.meta.title,
        description: home.meta.description,
        inLanguage: lang,
        isPartOf: { '@id': websiteId },
        about: { '@id': applicationId },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': applicationId,
        name: BRAND_NAME,
        description: home.meta.summary,
        url: `${origin}/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        publisher: { '@id': organizationId },
      },
    ],
  };
}

function siteIds() {
  const origin = siteUrl().origin;
  return { origin, organizationId: `${origin}/#organization`, websiteId: `${origin}/#website` };
}

/** Organization y WebSite: los mismos nodos (`@id`) en todas las páginas públicas. */
function siteNodes(): Record<string, unknown>[] {
  const { origin, organizationId, websiteId } = siteIds();
  return [
    { '@type': 'Organization', '@id': organizationId, name: BRAND_NAME, url: `${origin}/` },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: BRAND_NAME,
      url: `${origin}/`,
      inLanguage: ['es', 'en'],
      publisher: { '@id': organizationId },
    },
  ];
}

const BREADCRUMB_LABELS: Record<Language, { home: string; blog: string }> = {
  es: { home: 'Inicio', blog: 'Blog' },
  en: { home: 'Home', blog: 'Blog' },
};

/**
 * JSON-LD de un contenido: `WebPage` (página de contenido) o `Article` (artículo del blog), con
 * `BreadcrumbList`, enlazados por `@id` a la Organization y al WebSite del sitio.
 */
export function contentJsonLd(entry: ContentEntry): Record<string, unknown> {
  const { organizationId, websiteId } = siteIds();
  const url = canonicalFor(entry);
  const labels = BREADCRUMB_LABELS[entry.lang];
  const crumbs = [
    { name: labels.home, url: absolute(landingPath(entry.lang)) },
    ...(entry.kind === 'post' ? [{ name: labels.blog, url: absolute(blogIndexPath(entry.lang)) }] : []),
    { name: entry.title, url },
  ];
  const breadcrumbId = `${url}#breadcrumb`;
  const dates = { datePublished: entry.publishedAt, dateModified: entry.updatedAt ?? entry.publishedAt };

  const main =
    entry.kind === 'post'
      ? {
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: entry.title,
          description: entry.description,
          url,
          mainEntityOfPage: url,
          inLanguage: entry.lang,
          ...dates,
          author: entry.author ? { '@type': 'Person', name: entry.author } : { '@id': organizationId },
          publisher: { '@id': organizationId },
          isPartOf: { '@id': websiteId },
          breadcrumb: { '@id': breadcrumbId },
        }
      : {
          '@type': 'WebPage',
          '@id': `${url}#webpage`,
          name: entry.title,
          description: entry.description,
          url,
          inLanguage: entry.lang,
          ...dates,
          isPartOf: { '@id': websiteId },
          publisher: { '@id': organizationId },
          breadcrumb: { '@id': breadcrumbId },
        };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...siteNodes(),
      main,
      breadcrumbNode(breadcrumbId, crumbs),
    ],
  };
}

function breadcrumbNode(id: string, crumbs: { name: string; url: string }[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': id,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** JSON-LD de la página para agencias: `WebPage` y `BreadcrumbList`. Sin `offers`: no hay precios. */
export function agencyJsonLd(lang: Language): Record<string, unknown> {
  const { organizationId, websiteId } = siteIds();
  const { agencies, publicNav } = getServerTranslations(lang);
  const url = absolute(agencyPath(lang));
  const breadcrumbId = `${url}#breadcrumb`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...siteNodes(),
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        name: agencies.meta.title,
        description: agencies.meta.description,
        url,
        inLanguage: lang,
        isPartOf: { '@id': websiteId },
        publisher: { '@id': organizationId },
        breadcrumb: { '@id': breadcrumbId },
      },
      breadcrumbNode(breadcrumbId, [
        { name: BREADCRUMB_LABELS[lang].home, url: absolute(landingPath(lang)) },
        { name: publicNav.agencies, url },
      ]),
    ],
  };
}

/** Serializa JSON-LD para un `<script>`: escapa `<` para que ningún texto cierre la etiqueta. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
