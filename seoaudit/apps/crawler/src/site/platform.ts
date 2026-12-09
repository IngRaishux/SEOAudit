import type { SitemapSource } from '../sitemap/source';

/** Plugin SEO de WordPress detectado. */
export type SeoPlugin = 'yoast' | 'rank-math';

/** Señales de plataforma de una página, leídas del HTML completo (con comentarios). */
export interface PlatformSignals {
  wordpress: boolean;
  seoPlugin: SeoPlugin | null;
}

/** Resumen del sitio para el análisis: plataforma, plugin SEO y sitemap usado. */
export interface SiteSummary {
  sitemapUrl: string;
  sitemapSource: SitemapSource;
  wordpress: boolean;
  seoPlugin: SeoPlugin | null;
}

const WORDPRESS_MARKS = [
  /<meta[^>]+name=["']generator["'][^>]+content=["']WordPress/i,
  /<meta[^>]+content=["']WordPress[^"']*["'][^>]+name=["']generator["']/i,
  /["'(][^"'()]*\/wp-(?:content|includes)\//i,
  /<link[^>]+rel=["']https:\/\/api\.w\.org\/["']/i,
];
// Comentario de cabecera y clase del JSON-LD: si un plugin de caché quita comentarios queda la clase
const YOAST_MARKS = [/optimized with the Yoast SEO/i, /class=["'][^"']*yoast-schema-graph/i];
const RANK_MATH_MARKS = [/Search Engine Optimization by Rank Math/i, /class=["'][^"']*rank-math-schema/i];

export function detectPlatform(html: string): PlatformSignals {
  const seoPlugin: SeoPlugin | null = YOAST_MARKS.some((mark) => mark.test(html))
    ? 'yoast'
    : RANK_MATH_MARKS.some((mark) => mark.test(html))
      ? 'rank-math'
      : null;
  // Yoast y Rank Math solo existen para WordPress
  const wordpress = seoPlugin !== null || WORDPRESS_MARKS.some((mark) => mark.test(html));
  return { wordpress, seoPlugin };
}

/**
 * Combina las señales de las páginas rastreadas con la fuente del sitemap. Sin señales no se afirma
 * que el sitio no sea WordPress: `wordpress: false` significa "no detectado".
 */
export function summarizeSite(
  sitemapUrl: string,
  sitemapSource: SitemapSource,
  pages: ReadonlyArray<{ platform?: PlatformSignals }>
): SiteSummary {
  const counts: Record<SeoPlugin, number> = { yoast: 0, 'rank-math': 0 };
  let wordpressPages = 0;
  for (const page of pages) {
    if (page.platform?.wordpress) wordpressPages++;
    if (page.platform?.seoPlugin) counts[page.platform.seoPlugin]++;
  }
  const fromPages: SeoPlugin | null =
    counts.yoast === 0 && counts['rank-math'] === 0 ? null : counts.yoast >= counts['rank-math'] ? 'yoast' : 'rank-math';
  const fromSitemap: SeoPlugin | null = sitemapSource === 'yoast' || sitemapSource === 'rank-math' ? sitemapSource : null;
  const seoPlugin = fromPages ?? fromSitemap;
  const wordpress = wordpressPages > 0 || seoPlugin !== null || sitemapSource === 'wordpress';
  return { sitemapUrl, sitemapSource, wordpress, seoPlugin };
}
