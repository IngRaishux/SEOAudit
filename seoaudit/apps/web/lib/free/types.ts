// Tipos compartidos entre las rutas /api/free/* y el cliente de la landing

export type FreeErrorCode =
  | 'DISABLED'
  | 'INVALID_URL'
  | 'TURNSTILE_FAILED'
  | 'QUOTA_EXCEEDED'
  | 'NO_SITEMAP'
  | 'CRAWL_FAILED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'NOT_IN_JOB'
  | 'LOCKED'
  | 'AI_FAILED'
  | 'SERVER_ERROR';

/** Errores de `POST /api/free/report`; aparte de FreeErrorCode para no mezclarlos con los del análisis. */
export type FreeReportErrorCode =
  | 'DISABLED'
  | 'INVALID_EMAIL'
  | 'FORBIDDEN'
  | 'EXPIRED'
  | 'NOT_READY'
  | 'ALREADY_SENT'
  | 'REPORT_LIMIT'
  | 'MAIL_FAILED'
  | 'SERVER_ERROR';

/** Errores de `/api/free/llms-txt`. */
export type FreeLlmsTxtErrorCode =
  | 'DISABLED'
  | 'INVALID_EMAIL'
  | 'INVALID_URL'
  | 'TURNSTILE_FAILED'
  | 'LLMS_TXT_LIMIT'
  | 'QUOTA_EXCEEDED'
  | 'NO_SITEMAP'
  | 'CRAWL_FAILED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'SERVER_ERROR';

/** Estado de un llms.txt pedido: progreso del rastreo y, al terminar, el archivo completo. */
export interface FreeLlmsTxtStatus {
  status: 'running' | 'completed' | 'failed';
  processed: number;
  total: number;
  error: 'NO_SITEMAP' | 'CRAWL_FAILED' | null;
  result: { content: string; mode: 'ai' | 'fallback' } | null;
}

export interface FreeQuota {
  crawl: { used: number; limit: number };
  suggestions: { used: number; limit: number };
  /** ISO: siguiente medianoche UTC. */
  resetsAt: string;
}

/** Tipo de página de archivo de WordPress (bases por defecto), o null si no es un archivo. */
export type ArchiveKind = 'category' | 'tag' | 'author' | 'date' | 'pagination';

export interface FreePageSummary {
  url: string;
  statusCode: number;
  title: string | null;
  description: string | null;
  h1: string[];
  wordCount: number;
  canonical: string | null;
  /** Contenido de la meta robots, o null. */
  robots: string | null;
  archiveKind: ArchiveKind | null;
}

/** Fuente del sitemap usado: plugin SEO, WordPress nativo, robots.txt o ruta genérica. */
export type FreeSitemapSource = 'yoast' | 'rank-math' | 'wordpress' | 'robots' | 'generic';

/** Resumen del sitio analizado. `wordpress: false` significa "no detectado", no "no usa". */
export interface FreeSiteSummary {
  sitemapUrl: string;
  sitemapSource: FreeSitemapSource;
  wordpress: boolean;
  seoPlugin: 'yoast' | 'rank-math' | null;
}

/** Inicio del llms.txt y del JSON-LD del sitio, ya recortado en el servidor. */
export interface FreeGeoPreview {
  llmsTxt: string;
  jsonLd: string;
}

export interface FreeJobStatus {
  status: 'queued' | 'running' | 'completed' | 'failed';
  processed: number;
  total: number;
  error: FreeErrorCode | null;
  pages: FreePageSummary[] | null;
  site: FreeSiteSummary | null;
  /** URLs del sitemap antes del tope del cupo; solo con el análisis terminado. */
  sitemapTotal: number | null;
  preview: FreeGeoPreview | null;
  quota: FreeQuota;
}

export interface FreeSuggestion {
  title: string;
  description: string;
  keywords: string[];
}
