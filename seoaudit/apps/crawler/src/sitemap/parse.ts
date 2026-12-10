import { gunzipSync } from 'node:zlib';
import { XMLParser } from 'fast-xml-parser';
import type { HreflangAlternate } from '../crawler/parse';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });

export interface SitemapEntry {
  loc: string;
  /** Alternos declarados con <xhtml:link rel="alternate" hreflang>, con fuente "sitemap". */
  alternates: HreflangAlternate[];
}

interface XhtmlLink {
  rel?: string;
  hreflang?: string;
  href?: string;
}

interface SitemapUrlNode {
  loc: string;
  'xhtml:link'?: XhtmlLink | XhtmlLink[];
}

export interface SitemapOptions {
  fetchImpl?: typeof fetch;
  /** Si se indica, los sitemaps hijos de un índice que no lo cumplan se omiten. */
  accept?: (url: string) => boolean;
  /** Recibe el XML de cada sitemap descargado (el raíz primero): sirve para leer marcas sin pedirlo otra vez. */
  onXml?: (url: string, xml: string) => void;
}

export async function parseSitemap(sitemapUrl: string): Promise<string[]> {
  return (await parseSitemapEntries(sitemapUrl)).map((entry) => entry.loc);
}

export async function parseSitemapEntries(sitemapUrl: string, options: SitemapOptions = {}): Promise<SitemapEntry[]> {
  const xml = await fetchSitemapXml(sitemapUrl, options.fetchImpl ?? fetch);
  options.onXml?.(sitemapUrl, xml);
  const doc = parser.parse(xml);

  if (doc.sitemapindex) {
    const children = toArray<{ loc: string }>(doc.sitemapindex.sitemap)
      .map((s) => resolveLoc(s.loc, sitemapUrl))
      .filter((loc) => !options.accept || options.accept(loc));
    const nested = await Promise.all(children.map((loc) => parseSitemapEntries(loc, options)));
    return nested.flat();
  }

  if (doc.urlset) {
    return toArray<SitemapUrlNode>(doc.urlset.url).map((u) => {
      const loc = resolveLoc(u.loc, sitemapUrl);
      return { loc, alternates: sitemapAlternates(u['xhtml:link'], loc) };
    });
  }

  return [];
}

function sitemapAlternates(links: XhtmlLink | XhtmlLink[] | undefined, loc: string): HreflangAlternate[] {
  const seen = new Set<string>();
  const alternates: HreflangAlternate[] = [];
  for (const link of toArray(links)) {
    if (!(link.rel ?? '').toLowerCase().split(/\s+/).includes('alternate')) continue;
    const hreflang = (link.hreflang ?? '').trim();
    const href = link.href ? resolveLoc(link.href.trim(), loc) : '';
    if (!hreflang || !href) continue;
    const key = `${hreflang.toLowerCase()} ${href}`;
    if (seen.has(key)) continue;
    seen.add(key);
    alternates.push({ hreflang, href, source: 'sitemap' });
  }
  return alternates;
}

// Some sites emit <loc> as a path relative to the sitemap's own URL instead of
// an absolute URL (against the sitemap protocol spec, but seen in the wild),
// which crashes Node's fetch() since it has no document origin to resolve against.
function resolveLoc(loc: string, base: string): string {
  try {
    return new URL(loc, base).toString();
  } catch {
    return loc;
  }
}

async function fetchSitemapXml(url: string, fetchImpl: typeof fetch): Promise<string> {
  const res = await fetchImpl(url);

  if (!res.ok) throw new Error(`Failed to fetch sitemap: ${url} (${res.status})`);

  if (url.endsWith('.gz')) {
    const buf = Buffer.from(await res.arrayBuffer());
    return gunzipSync(buf).toString('utf-8');
  }
  return await res.text();
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}
