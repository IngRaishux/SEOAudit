import { SERP_LIMITS } from '@/lib/seo/serpLimits';
import type { FreePageSummary, FreeSiteSummary } from './types';

export type PageIssue =
  | 'status'
  | 'missing-title'
  | 'title-length'
  | 'missing-description'
  | 'description-length'
  | 'missing-h1'
  | 'multiple-h1'
  | 'missing-canonical'
  | 'canonical-other-url'
  | 'canonical-other-host'
  | 'possible-archive-duplicate';

const { titleMin, titleMax, descMin, descMax } = SERP_LIMITS.desktop;

type IssuePage = Pick<FreePageSummary, 'statusCode' | 'title' | 'description' | 'h1'> &
  Partial<Pick<FreePageSummary, 'url' | 'canonical' | 'robots' | 'archiveKind'>>;

/** URL comparable: host en minúsculas, sin fragmento y sin barra final (salvo la raíz). */
export function normalizeUrl(url: string, base?: string): URL | null {
  try {
    const parsed = new URL(url, base);
    parsed.hash = '';
    parsed.hostname = parsed.hostname.toLowerCase();
    if (parsed.pathname.length > 1) parsed.pathname = parsed.pathname.replace(/\/+$/, '');
    return parsed;
  } catch {
    return null;
  }
}

/** Problema de canonical de una página, o null si apunta a sí misma. */
export function canonicalIssue(pageUrl: string, canonical: string | null): PageIssue | null {
  if (!canonical?.trim()) return 'missing-canonical';
  const page = normalizeUrl(pageUrl);
  const target = normalizeUrl(canonical.trim(), pageUrl);
  if (!page || !target) return 'canonical-other-url';
  if (target.host !== page.host) return 'canonical-other-host';
  return target.href === page.href ? null : 'canonical-other-url';
}

const isNoindex = (robots: string | null | undefined) => /\bnoindex\b/i.test(robots ?? '');

/**
 * Problemas de una página, con los mismos rangos (escritorio) que la vista previa SERP. La
 * canonical se revisa si se conoce la URL; los archivos duplicados solo en sitios WordPress.
 */
export function pageIssues(page: IssuePage, site?: Pick<FreeSiteSummary, 'wordpress'> | null): PageIssue[] {
  const issues: PageIssue[] = [];
  if (page.statusCode !== 200) issues.push('status');

  const title = page.title?.trim() ?? '';
  if (!title) issues.push('missing-title');
  else if (title.length < titleMin || title.length > titleMax) issues.push('title-length');

  const description = page.description?.trim() ?? '';
  if (!description) issues.push('missing-description');
  else if (description.length < descMin || description.length > descMax) issues.push('description-length');

  const h1 = page.h1.filter((text) => text.trim() !== '');
  if (h1.length === 0) issues.push('missing-h1');
  else if (h1.length > 1) issues.push('multiple-h1');

  if (page.url !== undefined) {
    const canonical = canonicalIssue(page.url, page.canonical ?? null);
    if (canonical) issues.push(canonical);
    // Un archivo con noindex o canonical hacia otra URL ya le dice al buscador cuál es la buena
    const pointsElsewhere = canonical === 'canonical-other-url' || canonical === 'canonical-other-host';
    if (site?.wordpress && page.archiveKind && !isNoindex(page.robots) && !pointsElsewhere) {
      issues.push('possible-archive-duplicate');
    }
  }

  return issues;
}
