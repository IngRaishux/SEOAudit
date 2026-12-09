import { describe, expect, it, vi } from 'vitest';
import { sameHostFetch, isSameHost } from '../net/sameHost';
import { discoverSitemap, readRobotsSitemaps } from './discover';

const SITE = 'https://example.com';

type FakeFile = string | { redirect: string } | { status: number };

/** fetch simulado: sigue redirecciones (como fetch con redirect: 'follow') y fija `res.url`. */
function fakeFetch(files: Record<string, FakeFile>) {
  return vi.fn(async (input: string | URL, init?: RequestInit) => {
    let url = String(input);
    for (let hop = 0; hop < 5; hop++) {
      const file = files[url];
      if (file === undefined) return new Response('not found', { status: 404 });
      if (typeof file === 'object' && 'redirect' in file) {
        if (init?.redirect === 'manual') return new Response(null, { status: 301, headers: { location: file.redirect } });
        url = new URL(file.redirect, url).href;
        continue;
      }
      if (typeof file === 'object') return new Response(null, { status: file.status });
      const res = new Response(file, { status: 200 });
      Object.defineProperty(res, 'url', { value: url });
      return res;
    }
    throw new Error('too many redirects');
  }) as unknown as typeof fetch;
}

describe('discoverSitemap: rutas candidatas', () => {
  it('encuentra /sitemap_index.xml (Yoast, Rank Math) sin robots.txt', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/sitemap_index.xml`]: '<sitemapindex/>' });
    expect(await discoverSitemap(SITE, { fetchImpl })).toEqual({ url: `${SITE}/sitemap_index.xml`, origin: 'path' });
  });

  it('encuentra /wp-sitemap.xml (WordPress nativo)', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/wp-sitemap.xml`]: '<sitemapindex/>' });
    expect((await discoverSitemap(SITE, { fetchImpl }))?.url).toBe(`${SITE}/wp-sitemap.xml`);
  });

  it('sigue encontrando /sitemap.xml como antes', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/sitemap.xml`]: '<urlset/>' });
    expect((await discoverSitemap(SITE, { fetchImpl }))?.url).toBe(`${SITE}/sitemap.xml`);
  });

  it('informa la URL final tras una redirección (/sitemap.xml → /wp-sitemap.xml)', async () => {
    const fetchImpl = fakeFetch({
      [`${SITE}/sitemap.xml`]: { redirect: '/wp-sitemap.xml' },
      [`${SITE}/wp-sitemap.xml`]: '<sitemapindex/>',
    });
    // /wp-sitemap.xml también es candidata: se comprueba con una ruta que solo existe por redirección
    const only = fakeFetch({
      [`${SITE}/sitemap.xml`]: { redirect: '/wp-sitemap-index-real.xml' },
      [`${SITE}/wp-sitemap-index-real.xml`]: '<sitemapindex/>',
    });
    expect((await discoverSitemap(SITE, { fetchImpl }))?.url).toBe(`${SITE}/wp-sitemap.xml`);
    expect((await discoverSitemap(SITE, { fetchImpl: only }))?.url).toBe(`${SITE}/wp-sitemap-index-real.xml`);
  });

  it('con mismo host, descarta la redirección a otro host y prueba la siguiente candidata', async () => {
    const base = fakeFetch({
      [`${SITE}/sitemap_index.xml`]: { redirect: 'https://cdn.otro.com/sitemap.xml' },
      'https://cdn.otro.com/sitemap.xml': '<urlset/>',
      [`${SITE}/sitemap.xml`]: '<urlset/>',
    });
    const fetchImpl = sameHostFetch(SITE, base);
    const accept = (url: string) => isSameHost(url, SITE);
    expect((await discoverSitemap(SITE, { fetchImpl, accept }))?.url).toBe(`${SITE}/sitemap.xml`);
    const requested = vi.mocked(base).mock.calls.map(([url]) => String(url));
    expect(requested).not.toContain('https://cdn.otro.com/sitemap.xml');
  });

  it('reintenta con GET si HEAD responde 405', async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      if (url !== `${SITE}/sitemap_index.xml`) return new Response(null, { status: 404 });
      return new Response(init?.method === 'HEAD' ? null : '<sitemapindex/>', { status: init?.method === 'HEAD' ? 405 : 200 });
    }) as unknown as typeof fetch;
    expect((await discoverSitemap(SITE, { fetchImpl }))?.url).toBe(`${SITE}/sitemap_index.xml`);
  });
});

describe('discoverSitemap: robots.txt', () => {
  it('salta una primera declaración de otro dominio cuando se exige mismo host', async () => {
    const fetchImpl = fakeFetch({
      [`${SITE}/robots.txt`]: 'User-agent: *\nSitemap: https://cdn.otro.com/sitemap.xml\nSitemap: https://example.com/mapa.xml\n',
      'https://cdn.otro.com/sitemap.xml': '<urlset/>',
      [`${SITE}/mapa.xml`]: '<urlset/>',
    });
    const accept = (url: string) => isSameHost(url, SITE);
    expect(await discoverSitemap(SITE, { fetchImpl, accept })).toEqual({ url: `${SITE}/mapa.xml`, origin: 'robots' });
    expect(vi.mocked(fetchImpl).mock.calls.map(([u]) => String(u))).not.toContain('https://cdn.otro.com/sitemap.xml');
  });

  it('salta una primera declaración rota y usa la segunda', async () => {
    const fetchImpl = fakeFetch({
      [`${SITE}/robots.txt`]: 'Sitemap: https://example.com/roto.xml\nSitemap: https://example.com/bueno.xml',
      [`${SITE}/bueno.xml`]: '<urlset/>',
    });
    expect((await discoverSitemap(SITE, { fetchImpl }))?.url).toBe(`${SITE}/bueno.xml`);
  });

  it('sin candidatas ni declaraciones válidas devuelve null', async () => {
    const fetchImpl = fakeFetch({ [`${SITE}/robots.txt`]: 'Sitemap: https://example.com/roto.xml' });
    expect(await discoverSitemap(SITE, { fetchImpl })).toBeNull();
  });

  it('readRobotsSitemaps lee todas las líneas, sin distinguir mayúsculas y sin repetir', async () => {
    const fetchImpl = fakeFetch({
      [`${SITE}/robots.txt`]: 'sitemap: https://example.com/a.xml\nSITEMAP: /b.xml\nSitemap: https://example.com/a.xml\nDisallow: /x',
    });
    expect(await readRobotsSitemaps(SITE, fetchImpl)).toEqual([`${SITE}/a.xml`, `${SITE}/b.xml`]);
  });
});
