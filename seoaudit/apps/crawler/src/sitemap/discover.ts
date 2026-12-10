/**
 * Rutas donde se busca el sitemap, en orden. Las dos primeras son las de WordPress:
 * `/sitemap_index.xml` (Yoast SEO, Rank Math) y `/wp-sitemap.xml` (sitemap nativo desde WP 5.5).
 */
export const SITEMAP_PATHS = [
  '/sitemap_index.xml',
  '/wp-sitemap.xml',
  '/sitemap.xml',
  '/sitemap-index.xml',
  '/sitemap-0.xml',
  '/en/sitemap.xml',
  '/es/sitemap.xml',
];

export interface DiscoverOptions {
  fetchImpl?: typeof fetch;
  /** Si se indica, un sitemap (candidato, destino de redirección o de robots.txt) que no lo cumpla se ignora. */
  accept?: (url: string) => boolean;
}

/** Dónde se encontró el sitemap: en una ruta candidata o declarado en robots.txt. */
export type SitemapOrigin = 'path' | 'robots';

export interface DiscoveredSitemap {
  /** URL final del sitemap, tras seguir redirecciones. */
  url: string;
  origin: SitemapOrigin;
}

export async function discoverSitemap(siteUrl: string, options: DiscoverOptions = {}): Promise<DiscoveredSitemap | null> {
  const { fetchImpl = fetch, accept } = options;
  const base = new URL(siteUrl).origin;

  for (const path of SITEMAP_PATHS) {
    const finalUrl = await resolveExisting(`${base}${path}`, fetchImpl);
    if (finalUrl && (!accept || accept(finalUrl))) return { url: finalUrl, origin: 'path' };
  }

  for (const declared of await readRobotsSitemaps(base, fetchImpl)) {
    if (accept && !accept(declared)) continue;
    const finalUrl = await resolveExisting(declared, fetchImpl);
    if (finalUrl && (!accept || accept(finalUrl))) return { url: finalUrl, origin: 'robots' };
  }

  return null;
}

/**
 * URL final si `url` responde bien (siguiendo redirecciones), o null. Usa HEAD y reintenta con GET
 * si el servidor no admite HEAD (405).
 */
async function resolveExisting(url: string, fetchImpl: typeof fetch): Promise<string | null> {
  try {
    let res = await fetchImpl(url, { method: 'HEAD', redirect: 'follow' });
    if (res.status === 405) res = await fetchImpl(url, { method: 'GET', redirect: 'follow' });
    if (!res.ok) return null;
    // `res.url` es la URL tras las redirecciones; algunos fetch (o mocks) la dejan vacía
    return res.url || url;
  } catch {
    return null;
  }
}

/** Todas las líneas `Sitemap:` de robots.txt, en orden y sin repetir. */
export async function readRobotsSitemaps(base: string, fetchImpl: typeof fetch = fetch): Promise<string[]> {
  try {
    const res = await fetchImpl(`${base}/robots.txt`);
    if (!res.ok) return [];
    const text = await res.text();
    const urls = [...text.matchAll(/^\s*Sitemap:\s*(\S+)\s*$/gim)].map((match) => {
      try {
        return new URL(match[1], base).href;
      } catch {
        return null;
      }
    });
    return [...new Set(urls.filter((url): url is string => url !== null))];
  } catch {
    return [];
  }
}
