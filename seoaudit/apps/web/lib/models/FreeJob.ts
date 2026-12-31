import type { CrawlResult, PageSeo } from '@seo-optimizer/crawler';
import mongoose from 'mongoose';

export type FreeJobPage = Pick<
  PageSeo,
  'url' | 'statusCode' | 'title' | 'description' | 'canonical' | 'robots' | 'h1' | 'wordCount' | 'htmlLang'
>;

/** Solo lo que usan los resultados, el reporte y las sugerencias: sin HTML ni texto de las páginas. */
export interface FreeJobResult {
  site: CrawlResult['site'];
  sitemapTotal: number;
  pages: FreeJobPage[];
}

/**
 * Análisis gratuito de la landing. Vive en Mongo y no en memoria: en Vercel, el rastreo, el sondeo y
 * el reporte pueden ejecutarse en instancias distintas.
 */
/** llms.txt generado y si lo redactó la IA o es el respaldo armado con los títulos y descripciones. */
export interface FreeJobLlmsTxt {
  content: string;
  mode: 'ai' | 'fallback';
}

/** Herramienta que lanzó el trabajo: el analizador de la landing o el generador de llms.txt. */
export type FreeJobTool = 'analyzer' | 'llms-txt';

export interface IFreeJob {
  /** UUID del análisis (jobId). */
  _id: string;
  tool: FreeJobTool;
  url: string;
  /** Hash de la IP, nunca la IP. */
  visitor: string;
  status: 'running' | 'completed' | 'failed';
  processed: number;
  total: number;
  errorCode: 'NO_SITEMAP' | 'CRAWL_FAILED' | null;
  result: FreeJobResult | null;
  /** Solo del generador de llms.txt, al terminar. */
  llmsTxt: FreeJobLlmsTxt | null;
  /** Uso del generador de llms.txt ya devuelto: cada trabajo lo devuelve como mucho una vez. */
  llmsTxtReleasedAt: Date | null;
  startedAt: Date;
  /** Envío del reporte por correo, en curso o terminado: cada análisis admite uno. */
  reportSentAt: Date | null;
  /** Mongo borra el documento al pasar esta fecha (índice TTL). */
  expiresAt: Date;
}

const freeJobSchema = new mongoose.Schema<IFreeJob>({
  _id: { type: String, required: true },
  // Los trabajos anteriores al campo son del analizador
  tool: { type: String, enum: ['analyzer', 'llms-txt'], default: 'analyzer' },
  url: { type: String, required: true },
  visitor: { type: String, required: true },
  status: { type: String, enum: ['running', 'completed', 'failed'], required: true },
  processed: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  errorCode: { type: String, default: null },
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  llmsTxt: { type: mongoose.Schema.Types.Mixed, default: null },
  llmsTxtReleasedAt: { type: Date, default: null },
  startedAt: { type: Date, required: true },
  reportSentAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true },
});

freeJobSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default (mongoose.models.FreeJob as mongoose.Model<IFreeJob>) || mongoose.model<IFreeJob>('FreeJob', freeJobSchema);
