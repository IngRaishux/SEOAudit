import type { MetadataRoute } from 'next';
import { BRAND_NAME, siteUrl } from '@/lib/brand';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';

/**
 * SEO técnico del sitio público de SEObab: robots.txt, sitemap.xml, llms.txt y JSON-LD.
 * Todo sale de la URL base (`siteUrl()`) y de los textos de i18n: no hay datos duplicados.
 */

export const LANDING_LANGUAGES: Language[] = ['es', 'en'];

/** Rutas que no deben aparecer en buscadores: panel, API, flujos de cuenta e invitaciones. */
export const PRIVATE_PATHS = [
  '/api/',
  '/dashboard',
  '/sites',
  '/crawler',
  '/organizations',
  '/organization-settings',
  '/settings',
  '/invite/',
  '/sugerence',
  '/login',
  '/register',
];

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

export function sitemapEntries(): MetadataRoute.Sitemap {
  const alternates = {
    languages: {
      es: absolute(landingPath('es')),
      en: absolute(landingPath('en')),
      'x-default': absolute(landingPath('es')),
    },
  };
  return LANDING_LANGUAGES.map((lang) => ({
    url: absolute(landingPath(lang)),
    changeFrequency: 'weekly',
    priority: lang === 'es' ? 1 : 0.8,
    alternates,
  }));
}

/**
 * Archivo llms.txt (https://llmsfile.org) en un solo documento bilingüe: español e inglés en el
 * mismo H1, el resumen y las secciones. Cada enlace indica su idioma en el texto del enlace.
 */
export function buildLlmsTxt(): string {
  const es = getServerTranslations('es').home.meta;
  const en = getServerTranslations('en').home.meta;
  const esHome = absolute(landingPath('es'));
  const enHome = absolute(landingPath('en'));
  const registerUrl = absolute('/register');

  return [
    `# ${BRAND_NAME}`,
    '',
    `> ${es.description}`,
    `> ${en.description}`,
    '',
    `${BRAND_NAME} es una herramienta de auditoría SEO y GEO. Rastrea un sitio, detecta problemas de SEO, genera sugerencias con IA y prepara datos estructurados (JSON-LD) y un archivo llms.txt para los buscadores con IA.`,
    `${BRAND_NAME} is an SEO and GEO audit tool. It crawls a site, finds SEO issues, generates AI suggestions, and prepares structured data (JSON-LD) and an llms.txt file for AI search engines.`,
    '',
    '## Páginas principales / Main pages',
    '',
    `- [${BRAND_NAME} (Español)](${esHome}): Página principal en español: qué hace SEObab y sus funciones.`,
    `- [${BRAND_NAME} (English)](${enHome}): Home page in English: what SEObab does and its main features.`,
    '',
    '## Opcional / Optional',
    '',
    `- [Crear cuenta / Create account](${registerUrl}): Alta de cuenta para empezar a rastrear un sitio. / Create an account to start crawling a site.`,
    '',
  ].join('\n');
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
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: BRAND_NAME,
        url: `${origin}/`,
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: BRAND_NAME,
        url: `${origin}/`,
        inLanguage: ['es', 'en'],
        publisher: { '@id': organizationId },
      },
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
        description: home.meta.description,
        url: `${origin}/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        publisher: { '@id': organizationId },
      },
    ],
  };
}

/** Serializa JSON-LD para un `<script>`: escapa `<` para que ningún texto cierre la etiqueta. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
