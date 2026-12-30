/** Rastreadores de IA conocidos, con la empresa que los opera. */
export const AI_BOTS = [
  { agent: 'GPTBot', company: 'OpenAI' },
  { agent: 'OAI-SearchBot', company: 'OpenAI' },
  { agent: 'ChatGPT-User', company: 'OpenAI' },
  { agent: 'ClaudeBot', company: 'Anthropic' },
  { agent: 'Claude-SearchBot', company: 'Anthropic' },
  { agent: 'PerplexityBot', company: 'Perplexity' },
  { agent: 'Google-Extended', company: 'Google' },
  { agent: 'Applebot-Extended', company: 'Apple' },
  { agent: 'CCBot', company: 'Common Crawl' },
  { agent: 'Bytespider', company: 'ByteDance' },
  { agent: 'meta-externalagent', company: 'Meta' },
] as const;

export type AiBotAgent = (typeof AI_BOTS)[number]['agent'];

export interface RobotsTxtOptions {
  /** Bots de IA bloqueados; el resto queda permitido. */
  blocked: readonly string[];
  /** Rutas excluidas para todos los rastreadores. */
  disallow: readonly string[];
  sitemap?: string;
}

/** Ruta de robots.txt: empieza por `/` y no tiene espacios. */
export function isValidRobotsPath(path: string): boolean {
  return path.startsWith('/') && !/\s/.test(path);
}

/** Sitemap: URL absoluta http(s). */
export function isValidSitemapUrl(value: string): boolean {
  if (/\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/**
 * robots.txt: primero el grupo `User-agent: *` con las rutas excluidas (o `Allow: /` sin ninguna),
 * después un grupo por cada bot bloqueado y al final el sitemap. Los valores no válidos no entran.
 */
export function buildRobotsTxt({ blocked, disallow, sitemap }: RobotsTxtOptions): string {
  const paths = [...new Set(disallow.map((p) => p.trim()).filter(isValidRobotsPath))];
  const groups: string[][] = [['User-agent: *', ...(paths.length > 0 ? paths.map((p) => `Disallow: ${p}`) : ['Allow: /'])]];

  for (const { agent } of AI_BOTS) {
    if (blocked.includes(agent)) groups.push([`User-agent: ${agent}`, 'Disallow: /']);
  }

  const trimmedSitemap = sitemap?.trim();
  if (trimmedSitemap && isValidSitemapUrl(trimmedSitemap)) groups.push([`Sitemap: ${trimmedSitemap}`]);

  return `${groups.map((group) => group.join('\n')).join('\n\n')}\n`;
}
