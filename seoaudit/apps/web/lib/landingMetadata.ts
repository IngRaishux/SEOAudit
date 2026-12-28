import type { Metadata } from 'next';
import { AGENCY_PATHS, agencyPath } from '@/lib/agencies/paths';
import { BRAND_NAME } from '@/lib/brand';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { OG_IMAGE_SIZE } from '@/lib/seo/ogImage';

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
  /** Imagen para redes. Por defecto, la de la landing del idioma. */
  image?: { url: string; alt: string };
}

/** Imagen de la landing del idioma (`app/opengraph-image.tsx`, `app/en/opengraph-image.tsx`). */
function landingImage(lang: Language): { url: string; alt: string } {
  const path = landingPath(lang);
  return { url: `${path === '/' ? '' : path}/opengraph-image`, alt: getServerTranslations(lang).home.ogImage.alt };
}

/** Open Graph de las rutas que no usan `pageMetadata`: el layout (`/login`, `/register`) y la 404. */
export function fallbackOpenGraph(lang: Language): NonNullable<Metadata['openGraph']> {
  return { siteName: BRAND_NAME, type: 'website', images: [{ ...landingImage(lang), ...OG_IMAGE_SIZE }] };
}

/**
 * Metadatos de una página pública. Las rutas son relativas: el layout fija `metadataBase` y Next
 * las convierte en absolutas.
 */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path, lang, alternates, article, absoluteTitle, noindex } = input;
  const image = input.image ?? landingImage(lang);
  // Next reemplaza el openGraph del layout en vez de fusionarlo: siteName e imagen se repiten aquí
  const openGraphBase = {
    siteName: BRAND_NAME,
    title,
    description,
    locale: OG_LOCALE[lang],
    url: path,
    images: [{ url: image.url, alt: image.alt, ...OG_IMAGE_SIZE }],
  };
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
    twitter: { card: 'summary_large_image' },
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
  const { meta, ogImage } = getServerTranslations(lang).agencies;
  const path = agencyPath(lang);
  return pageMetadata({
    title: meta.title,
    description: meta.description,
    path,
    lang,
    alternates: AGENCY_PATHS,
    absoluteTitle: true,
    image: { url: `${path}/opengraph-image`, alt: ogImage.alt },
  });
}
