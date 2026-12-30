import { isDuplicateKey } from '@/lib/db/duplicateKey';
import connectMongoose from '@/lib/db/mongoose';
import FreeUsage from '@/lib/models/FreeUsage';
import { CONTACT_LIMIT } from '@/lib/contact/config';
import { FREE_LIMITS } from '@/lib/free/config';

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export interface FreeUsageCounts {
  crawlPages: number;
  suggestions: number;
}

/** Documento del día, creado si no existe. Dos creaciones simultáneas no fallan: se relee. */
async function ensureUsage(visitor: string, day: string) {
  await connectMongoose();
  for (let attempt = 0; ; attempt++) {
    try {
      return await FreeUsage.findOneAndUpdate(
        { visitor, day },
        { $setOnInsert: { crawlPages: 0, suggestions: 0, reports: 0, contacts: 0, llmsTxt: 0, expiresAt: new Date(Date.parse(day) + TWO_DAYS_MS) } },
        { upsert: true, new: true },
      ).lean();
    } catch (error) {
      if (!isDuplicateKey(error) || attempt >= MAX_ATTEMPTS) throw error;
    }
  }
}

export async function getUsage(visitor: string, day: string): Promise<FreeUsageCounts> {
  await connectMongoose();
  const usage = await FreeUsage.findOne({ visitor, day }).lean();
  return { crawlPages: usage?.crawlPages ?? 0, suggestions: usage?.suggestions ?? 0 };
}

/**
 * Reserva las páginas de rastreo que le quedan al visitante (como mucho `max`) y devuelve cuántas.
 * Compare-and-swap sobre el valor leído: dos reservas simultáneas no pueden pasar del límite.
 */
export async function reserveCrawl(
  visitor: string,
  day: string,
  limit: number = FREE_LIMITS.crawlPages,
  max: number = Infinity,
): Promise<number> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const usage = await ensureUsage(visitor, day);
    const used = usage?.crawlPages ?? 0;
    const available = Math.min(limit - used, max);
    if (available <= 0) return 0;
    const updated = await FreeUsage.findOneAndUpdate(
      { visitor, day, crawlPages: used },
      { $inc: { crawlPages: available } },
      { new: true },
    ).lean();
    if (updated) return available;
  }
  return 0;
}

/** Devuelve las páginas reservadas que no se llegaron a rastrear. */
export async function settleCrawl(visitor: string, day: string, unused: number): Promise<void> {
  if (unused <= 0) return;
  await connectMongoose();
  await FreeUsage.updateOne({ visitor, day }, { $inc: { crawlPages: -unused } });
}

/** Reserva una sugerencia si queda cupo; false si está agotado. */
export async function reserveSuggestion(visitor: string, day: string, limit: number = FREE_LIMITS.suggestions): Promise<boolean> {
  await ensureUsage(visitor, day);
  const updated = await FreeUsage.findOneAndUpdate(
    { visitor, day, suggestions: { $lt: limit } },
    { $inc: { suggestions: 1 } },
    { new: true },
  ).lean();
  return updated !== null;
}

/** Devuelve una sugerencia reservada cuya generación falló. */
export async function releaseSuggestion(visitor: string, day: string): Promise<void> {
  await connectMongoose();
  await FreeUsage.updateOne({ visitor, day, suggestions: { $gt: 0 } }, { $inc: { suggestions: -1 } });
}

/**
 * Reserva un envío del reporte por correo si queda cupo; false si está agotado.
 * `$not: { $gte }` y no `$lt`: también cuenta como 0 un documento creado antes de existir el campo.
 */
export async function reserveReport(visitor: string, day: string, limit: number = FREE_LIMITS.reports): Promise<boolean> {
  await ensureUsage(visitor, day);
  const updated = await FreeUsage.findOneAndUpdate(
    { visitor, day, reports: { $not: { $gte: limit } } },
    { $inc: { reports: 1 } },
    { new: true },
  ).lean();
  return updated !== null;
}

/** Devuelve un envío reservado que falló. */
export async function releaseReport(visitor: string, day: string): Promise<void> {
  await connectMongoose();
  await FreeUsage.updateOne({ visitor, day, reports: { $gt: 0 } }, { $inc: { reports: -1 } });
}

/** Visitante fijo con el que se cuenta el límite global de llms.txt. */
export const GLOBAL_VISITOR = 'global';

/**
 * Reserva un llms.txt si queda cupo; false si está agotado. Para el límite global se llama con
 * `GLOBAL_VISITOR`. Mismo filtro que `reserveReport`: un documento anterior al campo cuenta como 0.
 */
export async function reserveLlmsTxt(visitor: string, day: string, limit: number = FREE_LIMITS.llmsTxt): Promise<boolean> {
  await ensureUsage(visitor, day);
  const updated = await FreeUsage.findOneAndUpdate(
    { visitor, day, llmsTxt: { $not: { $gte: limit } } },
    { $inc: { llmsTxt: 1 } },
    { new: true },
  ).lean();
  return updated !== null;
}

/** Devuelve un llms.txt reservado: el rastreo falló o se entregó el respaldo sin IA. */
export async function releaseLlmsTxt(visitor: string, day: string): Promise<void> {
  await connectMongoose();
  await FreeUsage.updateOne({ visitor, day, llmsTxt: { $gt: 0 } }, { $inc: { llmsTxt: -1 } });
}

/** Reserva un mensaje de contacto si queda cupo; false si está agotado. Mismo filtro que `reserveReport`. */
export async function reserveContact(visitor: string, day: string, limit: number = CONTACT_LIMIT): Promise<boolean> {
  await ensureUsage(visitor, day);
  const updated = await FreeUsage.findOneAndUpdate(
    { visitor, day, contacts: { $not: { $gte: limit } } },
    { $inc: { contacts: 1 } },
    { new: true },
  ).lean();
  return updated !== null;
}

/** Devuelve un mensaje reservado cuyo envío falló. */
export async function releaseContact(visitor: string, day: string): Promise<void> {
  await connectMongoose();
  await FreeUsage.updateOne({ visitor, day, contacts: { $gt: 0 } }, { $inc: { contacts: -1 } });
}
