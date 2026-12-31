import { crawlSite, NoSitemapError, type PageSeo } from '@seo-optimizer/crawler';
import type { FreeJobPage, FreeJobResult, IFreeJob } from '@/lib/models/FreeJob';
import { completeFreeJob, failFreeJob, updateFreeJobProgress } from '@/lib/repositories/freeJobRepository';
import { settleCrawl } from '@/lib/repositories/freeUsageRepository';
import type { FreePageSummary, FreeSiteSummary } from './types';
import { archiveKind } from './wordpress';

/** Resumen por página que ve el visitante: sin HTML ni texto completo. */
export function summarizePages(job: Pick<IFreeJob, 'result'>): FreePageSummary[] {
  return (job.result?.pages ?? []).map((page) => ({
    url: page.url,
    statusCode: page.statusCode,
    title: page.title,
    description: page.description,
    h1: page.h1 ?? [],
    wordCount: page.wordCount,
    canonical: page.canonical ?? null,
    robots: page.robots ?? null,
    archiveKind: archiveKind(page.url),
  }));
}

/** Resumen del sitio (WordPress, plugin SEO, sitemap y su fuente) del análisis terminado. */
export function summarizeSite(job: Pick<IFreeJob, 'result'>): FreeSiteSummary | null {
  const site = job.result?.site;
  if (!site) return null;
  return { sitemapUrl: site.sitemapUrl, sitemapSource: site.sitemapSource, wordpress: site.wordpress, seoPlugin: site.seoPlugin };
}

/** Lo que se guarda de cada página: el contenido completo no sale del rastreo. */
const toJobPage = ({ url, statusCode, title, description, canonical, robots, h1, wordCount, htmlLang }: PageSeo): FreeJobPage => ({
  url,
  statusCode,
  title,
  description,
  canonical,
  robots,
  h1,
  wordCount,
  htmlLang,
});

export interface FreeCrawlInput {
  jobId: string;
  url: string;
  visitor: string;
  /** Día UTC del cupo reservado, para devolver lo no usado aunque se cruce la medianoche. */
  day: string;
  reserved: number;
}

export type FreeCrawlOutcome = { result: FreeJobResult } | { result: null; errorCode: 'NO_SITEMAP' | 'CRAWL_FAILED' };

/**
 * Rastrea como máximo las páginas reservadas, solo del mismo host y sin renderizado, guardando el
 * progreso, y devuelve al cupo lo que no se rastreó. No termina el trabajo: eso lo hace quien llama.
 */
export async function crawlFreeJob({ jobId, url, visitor, day, reserved }: FreeCrawlInput): Promise<FreeCrawlOutcome> {
  let result: FreeJobResult | null = null;
  let errorCode: 'NO_SITEMAP' | 'CRAWL_FAILED' = 'CRAWL_FAILED';
  try {
    const crawl = await crawlSite(url, {
      maxUrls: reserved,
      concurrency: 3,
      renderJs: false,
      sameHostOnly: true,
      crawl4aiUrl: process.env.CRAWL4AI_URL || 'http://localhost:11235',
      onProgress: (processed, total) => {
        void updateFreeJobProgress(jobId, processed, total).catch((error) =>
          console.error('Free crawl: could not save progress', jobId, error),
        );
      },
    });
    const pages = crawl.pages.filter((page) => !page.url.endsWith('.xml'));
    // El rastreador no lanza si una página falla: la devuelve vacía y sin código HTTP
    if (pages.length > 0 && pages.every((page) => !page.statusCode)) throw new Error('No page could be crawled');
    // Lo que no es una página tampoco cuenta en el total del sitemap: si no, un sitio completo parecería parcial
    const skipped = crawl.pages.length - pages.length;
    result = { site: crawl.site, sitemapTotal: crawl.sitemapTotal - skipped, pages: pages.map(toJobPage) };
  } catch (error) {
    if (error instanceof NoSitemapError) errorCode = 'NO_SITEMAP';
    console.error('Free crawl failed', jobId, error instanceof Error ? error.message : String(error));
  }

  // Antes de publicar el final: así el último sondeo ya trae el cupo ajustado
  await settleCrawl(visitor, day, reserved - (result?.pages.length ?? 0)).catch((error) =>
    console.error('Free crawl: could not settle quota', jobId, error),
  );
  return result ? { result } : { result: null, errorCode };
}

/** Análisis gratuito: rastrea y guarda el resultado, que caduca a la hora. */
export async function runFreeCrawl(input: FreeCrawlInput): Promise<void> {
  const outcome = await crawlFreeJob(input);
  await (outcome.result ? completeFreeJob(input.jobId, outcome.result) : failFreeJob(input.jobId, outcome.errorCode)).catch((error) =>
    console.error('Free crawl: could not save result', input.jobId, error),
  );
}
