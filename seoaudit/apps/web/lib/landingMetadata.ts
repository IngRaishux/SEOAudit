import type { Metadata } from 'next';
import { AGENCY_PATHS, agencyPath } from '@/lib/agencies/paths';
import { BRAND_NAME } from '@/lib/brand';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';

const OG_LOCALE: Record<Language, string> = { es: 'es_MX', en: 'en_US' };

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Ruta canónica relativa (`/blog/x`) o URL absoluta si la canonical es explícita. */
  path: string;
  lang: Language;
  /**
   * Versiones por idioma. Solo cuando existe la traducción: sin ella la página no declara hreflang.
   * `x-default` apunta siempre a la versión en español.
   */
  alternates?: Record<Language, string>;
  /** Fechas de un artículo: Open Graph pasa a tipo `article`. */
  article?: { publishedTime: string; modifiedTime?: string; authors?: string[] };
  /** El título ya incluye la marca y no debe pasar por la plantilla "%s · SEObab". */
  absoluteTitle?: boolean;
  /** Borradores visibles fuera de producción: no deben indexarse. */
  noindex?: boolean;
}

/**
 * Metadatos de una página pública. Las rutas son relativas: el layout fija `metadataBase` y Next
 * las convierte en absolutas.
 */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path, lang, alternates, article, absoluteTitle, noindex } = input;
  // Next reemplaza el openGraph del layout en vez de fusionarlo: siteName se repite aquí
  const openGraphBase = { siteName: BRAND_NAME, title, description, locale: OG_LOCALE[lang], url: path };
  const openGraph: Metadata['openGraph'] = article
    ? {
        ...openGraphBase,
        type: 'article',
        publishedTime: article.publishedTime,
        modifiedTime: article.modifiedTime,
        authors: article.authors,
      }
    : { ...openGraphBase, type: 'website' };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    openGraph,
    alternates: {
      canonical: path,
      ...(alternates && { languages: { es: alternates.es, en: alternates.en, 'x-default': alternates.es } }),
    },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}

/** Metadatos de la landing en su idioma. Las dos landings declaran las mismas alternativas. */
export function landingMetadata(lang: Language): Metadata {
  const { title, description } = getServerTranslations(lang).home.meta;
  return pageMetadata({
    title,
    description,
    path: landingPath(lang),
    lang,
    alternates: { es: landingPath('es'), en: landingPath('en') },
    absoluteTitle: true,
  });
}

/** Metadatos de la página para agencias, con las mismas alternativas en los dos idiomas. */
export function agencyMetadata(lang: Language): Metadata {
  const { title, description } = getServerTranslations(lang).agencies.meta;
  return pageMetadata({ title, description, path: agencyPath(lang), lang, alternates: AGENCY_PATHS, absoluteTitle: true });
}
