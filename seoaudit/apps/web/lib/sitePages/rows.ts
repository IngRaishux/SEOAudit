import { normalizeUrl } from '@/lib/free/issues';
import { sortAlternates, type HreflangAlternate, type HreflangReview } from '@/lib/hreflang/review';
import type { PageMetrics } from './metrics';

type Translate = (path: string) => string;

/** Página tal como llega a la vista de páginas del sitio. */
export interface SitePageInput {
  url: string;
  title?: string;
  description?: string;
  statusCode?: number;
  headings?: string[];
  metaTags?: Array<{ name: string; content: string }>;
  /** undefined: rastreada antes de capturar hreflang */
  alternates?: HreflangAlternate[];
  /** undefined: rastreada antes de capturar og:url; null: la página no la declara */
  ogUrl?: string | null;
  canonical?: string | null;
  htmlLang?: string;
  metrics?: PageMetrics;
}

export type OgUrlStatus = 'unknown' | 'missing' | 'match' | 'mismatch';

export type StatusTone = 'success' | 'error' | 'info';

/** Fila con los valores que comparten la tabla, el PDF y el XLSX. */
export interface PageRow {
  url: string;
  ogUrl: string | null;
  ogUrlStatus: OgUrlStatus;
  /** og:url con su problema como texto plano, para los archivos exportados. */
  ogUrlText: string;
  title: string | null;
  description: string | null;
  /** Códigos de los alternos en el orden de la tabla (x-default al final). */
  languages: string[];
  /** Idiomas como texto plano, para los archivos exportados. */
  languagesText: string;
  headingsCount: number;
  headings: string[];
  statusCode: number | null;
  statusTone: StatusTone;
  canonical: string | null;
  robots: string | null;
  htmlLang: string | null;
  /** false: rastreada antes de capturar el idioma del HTML (llegó junto con hreflang). */
  htmlLangCaptured: boolean;
  ogTitle: string | null;
  /** Solo la etiqueta; el respaldo entre descripciones es de `description`. */
  ogDescription: string | null;
  ogImage: string | null;
  metrics: PageMetrics;
}

const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((acc, [key, value]) => acc.replaceAll(`{{${key}}}`, String(value)), text);

const clean = (value: string | undefined | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const metaContent = (page: Pick<SitePageInput, 'metaTags'>, name: string) =>
  clean(page.metaTags?.find((tag) => tag.name === name)?.content);

/** Meta description; si falta, og:description; si tampoco hay, null. */
export function pageDescription(page: Pick<SitePageInput, 'description' | 'metaTags'>): string | null {
  return clean(page.description) ?? metaContent(page, 'og:description');
}

/** Mismo criterio de color que el distintivo de estado de la tabla. */
export function statusTone(statusCode: number | null | undefined): StatusTone {
  if (statusCode === 200) return 'success';
  if (statusCode && statusCode >= 400) return 'error';
  return 'info';
}

/**
 * Compara og:url con la URL de la página. Ignora el fragmento y la barra final, igual que la
 * revisión de canonical; protocolo, host, ruta y parámetros deben coincidir. Una og:url relativa
 * no es válida en Open Graph y cuenta como distinta.
 */
export function ogUrlStatus(pageUrl: string, ogUrl: string | null | undefined): OgUrlStatus {
  if (ogUrl === undefined) return 'unknown';
  const value = clean(ogUrl);
  if (!value) return 'missing';
  const target = normalizeUrl(value);
  return target !== null && target.href === normalizeUrl(pageUrl)?.href ? 'match' : 'mismatch';
}

/** Que falte og:url cuenta como problema igual que si apunta a otra URL. */
export const hasOgUrlProblem = (status: OgUrlStatus) => status === 'missing' || status === 'mismatch';

export function toPageRow(page: SitePageInput, review: HreflangReview | undefined, t: Translate): PageRow {
  const alternates = page.alternates;
  const languages = alternates ? sortAlternates(alternates).map((a) => a.hreflang) : [];
  const problems = review?.issues.filter((issue) => issue.type !== 'unverifiable').length ?? 0;

  let languagesText: string;
  if (alternates === undefined) {
    languagesText = t('siteDetails.hreflang.recrawl');
  } else if (alternates.length === 0) {
    languagesText = '—';
  } else {
    languagesText = languages.join(', ');
    if (problems > 0) {
      languagesText += ` (${fill(t('siteDetails.hreflang.problemsCount'), { count: problems })})`;
    }
  }

  const ogUrl = clean(page.ogUrl);
  const ogStatus = ogUrlStatus(page.url, page.ogUrl);
  let ogUrlText = ogUrl ?? '';
  if (ogStatus === 'unknown') ogUrlText = t('siteDetails.ogUrl.recrawl');
  else if (ogStatus === 'missing') ogUrlText = t('siteDetails.ogUrl.missing');
  else if (ogStatus === 'mismatch') ogUrlText += ` (${t('siteDetails.ogUrl.mismatch')})`;

  const headings = page.headings ?? [];
  const statusCode = page.statusCode ?? null;
  const htmlLang = clean(page.htmlLang);
  return {
    url: page.url,
    ogUrl,
    ogUrlStatus: ogStatus,
    ogUrlText,
    title: clean(page.title),
    description: pageDescription(page),
    languages,
    languagesText,
    headingsCount: headings.length,
    headings,
    statusCode,
    statusTone: statusTone(statusCode),
    canonical: clean(page.canonical),
    robots: metaContent(page, 'robots'),
    htmlLang,
    htmlLangCaptured: htmlLang !== null || alternates !== undefined,
    ogTitle: metaContent(page, 'og:title'),
    ogDescription: metaContent(page, 'og:description'),
    ogImage: metaContent(page, 'og:image'),
    metrics: page.metrics ?? { status: 'unavailable' },
  };
}
