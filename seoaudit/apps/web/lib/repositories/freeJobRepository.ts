import connectMongoose from '@/lib/db/mongoose';
import { utcDay } from '@/lib/free/quota';
import { FREE_SESSION_TTL_MS } from '@/lib/free/session';
import FreeJob, { type FreeJobLlmsTxt, type FreeJobResult, type FreeJobTool, type IFreeJob } from '@/lib/models/FreeJob';
import { GLOBAL_VISITOR, releaseLlmsTxt } from './freeUsageRepository';

/** Más que el maxDuration del rastreo (300 s): pasado este plazo, la función que lo ejecutaba ya no existe. */
const STALE_MS = 6 * 60 * 1000;

export async function createFreeJob(
  url: string,
  visitor: string,
  now: Date = new Date(),
  tool: FreeJobTool = 'analyzer',
): Promise<string> {
  await connectMongoose();
  const id = crypto.randomUUID();
  await FreeJob.create({
    _id: id,
    tool,
    url,
    visitor,
    status: 'running',
    startedAt: now,
    expiresAt: new Date(now.getTime() + FREE_SESSION_TTL_MS),
  });
  return id;
}

/**
 * Devuelve el uso del generador al visitante y al total del día, como mucho una vez por trabajo: solo
 * quien marca `llmsTxtReleasedAt` lo devuelve, aunque lo pidan a la vez varios sondeos o el propio trabajo.
 */
export async function releaseLlmsTxtJob(id: string, visitor: string, day: string, now: Date = new Date()): Promise<void> {
  try {
    await connectMongoose();
    const claim = await FreeJob.updateOne(
      { _id: id, tool: 'llms-txt', status: 'running', llmsTxtReleasedAt: null },
      { $set: { llmsTxtReleasedAt: now } },
    );
    if (claim.matchedCount === 0) return;
    await Promise.all([releaseLlmsTxt(visitor, day), releaseLlmsTxt(GLOBAL_VISITOR, day)]);
  } catch (error) {
    console.error('llms.txt: could not release quota', id, error);
  }
}

/** Análisis del visitante, o null si no existe, caducó o es de otro. */
export async function getFreeJob(id: string, visitor: string, now: Date = new Date()): Promise<IFreeJob | null> {
  await connectMongoose();
  // El borrado por TTL puede tardar un minuto: la caducidad se comprueba también aquí
  const job = await FreeJob.findOne({ _id: id, visitor, expiresAt: { $gt: now } }).lean<IFreeJob>();
  if (job?.status === 'running' && now.getTime() - job.startedAt.getTime() > STALE_MS) {
    // La función se cortó antes de devolver el uso. El día es el de la reserva, no el de esta consulta
    if (job.tool === 'llms-txt') await releaseLlmsTxtJob(id, visitor, utcDay(job.startedAt), now);
    return { ...job, status: 'failed', errorCode: 'CRAWL_FAILED' };
  }
  return job;
}

export async function updateFreeJobProgress(id: string, processed: number, total: number): Promise<void> {
  await connectMongoose();
  // $max: los avances se guardan sin esperar y pueden llegar desordenados
  await FreeJob.updateOne({ _id: id, status: 'running' }, { $max: { processed }, $set: { total } });
}

export async function completeFreeJob(id: string, result: FreeJobResult): Promise<void> {
  await connectMongoose();
  await FreeJob.updateOne({ _id: id }, { $set: { status: 'completed', result } });
}

/** Termina un trabajo del generador con las páginas rastreadas y el llms.txt. */
export async function completeLlmsTxtJob(id: string, result: FreeJobResult, llmsTxt: FreeJobLlmsTxt): Promise<void> {
  await connectMongoose();
  await FreeJob.updateOne({ _id: id }, { $set: { status: 'completed', result, llmsTxt } });
}

export async function failFreeJob(id: string, errorCode: NonNullable<IFreeJob['errorCode']>): Promise<void> {
  await connectMongoose();
  await FreeJob.updateOne({ _id: id }, { $set: { status: 'failed', errorCode } });
}

/** Marca el único envío del reporte; false si ya se envió o se está enviando. */
export async function claimFreeReport(id: string, now: Date = new Date()): Promise<boolean> {
  await connectMongoose();
  const result = await FreeJob.updateOne({ _id: id, reportSentAt: null }, { $set: { reportSentAt: now } });
  return result.matchedCount > 0;
}

/** Permite reintentar un reporte que no llegó a enviarse. */
export async function unclaimFreeReport(id: string): Promise<void> {
  await connectMongoose();
  await FreeJob.updateOne({ _id: id }, { $set: { reportSentAt: null } });
}
