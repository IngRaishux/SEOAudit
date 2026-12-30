import { describe, expect, it } from 'vitest';
import { AI_BOTS, buildRobotsTxt, isValidRobotsPath, isValidSitemapUrl } from './robotsTxt';

describe('buildRobotsTxt', () => {
  it('por defecto permite todo y no bloquea ningún bot de IA', () => {
    expect(buildRobotsTxt({ blocked: [], disallow: [] })).toBe('User-agent: *\nAllow: /\n');
  });

  it('un bot bloqueado tiene su grupo con Disallow: /', () => {
    expect(buildRobotsTxt({ blocked: ['GPTBot'], disallow: [] })).toBe('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n');
  });

  it('las rutas excluidas van en el grupo de todos los rastreadores', () => {
    const txt = buildRobotsTxt({ blocked: [], disallow: ['/admin', '/carrito'] });
    expect(txt).toBe('User-agent: *\nDisallow: /admin\nDisallow: /carrito\n');
  });

  it('el sitemap válido va al final; uno no válido no entra', () => {
    expect(buildRobotsTxt({ blocked: ['CCBot'], disallow: [], sitemap: 'https://ejemplo.com/sitemap.xml' })).toMatch(
      /Disallow: \/\n\nSitemap: https:\/\/ejemplo\.com\/sitemap\.xml\n$/
    );
    expect(buildRobotsTxt({ blocked: [], disallow: [], sitemap: 'sitemap.xml' })).not.toContain('Sitemap');
  });

  it('descarta rutas no válidas o repetidas y sigue el orden de la lista de bots', () => {
    const txt = buildRobotsTxt({ blocked: ['CCBot', 'GPTBot'], disallow: ['admin', '/a b', '/x', '/x'] });
    expect(txt).toBe('User-agent: *\nDisallow: /x\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n');
  });
});

describe('validaciones', () => {
  it('rutas', () => {
    expect(isValidRobotsPath('/admin')).toBe(true);
    expect(isValidRobotsPath('admin')).toBe(false);
    expect(isValidRobotsPath('/mi ruta')).toBe(false);
  });

  it('sitemap', () => {
    expect(isValidSitemapUrl('https://ejemplo.com/sitemap.xml')).toBe(true);
    expect(isValidSitemapUrl('http://ejemplo.com/s.xml')).toBe(true);
    expect(isValidSitemapUrl('sitemap.xml')).toBe(false);
    expect(isValidSitemapUrl('/sitemap.xml')).toBe(false);
    expect(isValidSitemapUrl('ftp://ejemplo.com/s.xml')).toBe(false);
  });
});

describe('AI_BOTS', () => {
  it('incluye los rastreadores de la spec', () => {
    const agents = AI_BOTS.map((b) => b.agent);
    for (const agent of ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'meta-externalagent']) {
      expect(agents).toContain(agent);
    }
  });
});
