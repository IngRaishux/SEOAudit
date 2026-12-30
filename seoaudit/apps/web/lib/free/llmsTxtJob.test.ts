import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Doc = Record<string, unknown>;
const store = vi.hoisted(() => ({ jobs: new Map<string, Record<string, unknown>>(), usage: new Map<string, number>(), cut: false }));

vi.mock('@seo-optimizer/crawler', () => ({ crawlSite: vi.fn(), NoSitemapError: class extends Error {} }));
vi.mock('@/lib/db/mongoose', () => ({ default: vi.fn() }));
// Colección falsa: como en Mongo, filtrar y actualizar un documento es una sola operación
vi.mock('@/lib/models/FreeJob', () => {
  const find = (filter: Doc) => {
    const job = store.jobs.get(filter._id as string);
    const matches = Object.entries(filter).every(([key, value]) =>
      value !== null && typeof value === 'object' ? (job?.[key] as Date) > (value as { $gt: Date }).$gt : (job?.[key] ?? null) === value,
    );
    return job && matches ? job : null;
  };
  return {
    default: {
      create: vi.fn(async (doc: Doc) => void store.jobs.set(doc._id as string, { ...doc })),
      findOne: vi.fn((filter: Doc) => {
        const job = find(filter);
        return { lean: async () => (job ? { ...job } : null) };
      }),
      updateOne: vi.fn(async (filter: Doc, update: { $set: Doc }) => {
        if (store.cut && update.$set.status) throw new Error('cortado');
        const job = find(filter);
        if (job) Object.assign(job, update.$set);
        return { matchedCount: job ? 1 : 0 };
      }),
    },
  };
});
vi.mock('@/lib/repositories/freeUsageRepository', () => ({
  GLOBAL_VISITOR: 'global',
  settleCrawl: vi.fn(async () => undefined),
  releaseLlmsTxt: vi.fn(async (visitor: string, day: string) => {
    const key = `${visitor} ${day}`;
    store.usage.set(key, (store.usage.get(key) ?? 0) - 1);
  }),
}));

import { crawlSite } from '@seo-optimizer/crawler';
import type { FreeJobTool } from '@/lib/models/FreeJob';
import { createFreeJob, getFreeJob } from '@/lib/repositories/freeJobRepository';
import { settleCrawl } from '@/lib/repositories/freeUsageRepository';
import { runLlmsTxtJob } from './llmsTxtJob';

const URL_HOME = 'https://ejemplo.com/';
const VISITOR = 'visitante';
const DAY = '2026-12-30';
const START = new Date(`${DAY}T23:58:00Z`);
/** Pasados los 6 minutos, y ya en el día siguiente. */
const STALE = new Date('2026-12-31T00:05:00Z');

const page = { url: URL_HOME, statusCode: 200, title: 'Ejemplo', description: 'Pan', h1: [], wordCount: 1 };
const crawled = (pages: unknown[]) => ({ site: {}, sitemapTotal: pages.length, pages }) as unknown as Awaited<ReturnType<typeof crawlSite>>;
const aiModel = vi.fn();

const usage = () => ({ visitor: store.usage.get(`${VISITOR} ${DAY}`), global: store.usage.get(`global ${DAY}`) });
const USED = { visitor: 2, global: 7 };
const RELEASED = { visitor: 1, global: 6 };

const create = (tool: FreeJobTool = 'llms-txt') => createFreeJob(URL_HOME, VISITOR, START, tool);
const run = (jobId: string) => runLlmsTxtJob({ jobId, url: URL_HOME, visitor: VISITOR, day: DAY, reserved: 10 }, aiModel);

beforeEach(() => {
  store.jobs.clear();
  store.cut = false;
  store.usage = new Map([
    [`${VISITOR} ${DAY}`, USED.visitor],
    [`global ${DAY}`, USED.global],
  ]);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.mocked(crawlSite).mockResolvedValue(crawled([page]));
  aiModel.mockResolvedValue({ title: 'Ejemplo', summary: '', sections: [{ title: 'Inicio', links: [{ url: URL_HOME, description: '' }] }] });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('runLlmsTxtJob: uso del generador', () => {
  it('con el archivo de la IA, el uso se queda descontado', async () => {
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'completed', llmsTxt: { mode: 'ai' } });
    expect(usage()).toEqual(USED);
  });

  it('si el rastreo falla, lo devuelve al visitante y al total del día', async () => {
    vi.mocked(crawlSite).mockRejectedValue(new Error('caído'));
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'failed', errorCode: 'CRAWL_FAILED' });
    expect(aiModel).not.toHaveBeenCalled();
    expect(usage()).toEqual(RELEASED);
  });

  it('si el rastreo termina sin páginas, también', async () => {
    vi.mocked(crawlSite).mockResolvedValue(crawled([]));
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'failed', errorCode: 'CRAWL_FAILED' });
    expect(aiModel).not.toHaveBeenCalled();
    expect(usage()).toEqual(RELEASED);
  });

  it('si todas las páginas fallan (Crawl4AI caído), falla y devuelve el uso y las páginas', async () => {
    const failed = { ...page, statusCode: 0, title: null, description: null };
    vi.mocked(crawlSite).mockResolvedValue(crawled([failed, { ...failed, url: `${URL_HOME}menu` }]));
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'failed', errorCode: 'CRAWL_FAILED' });
    expect(aiModel).not.toHaveBeenCalled();
    expect(usage()).toEqual(RELEASED);
    expect(settleCrawl).toHaveBeenCalledWith(VISITOR, DAY, 10);
  });

  it('si solo fallan algunas, sigue y las conserva: su URL es del sitemap', async () => {
    const failed = { ...page, url: `${URL_HOME}menu`, statusCode: 0, title: null, description: null };
    vi.mocked(crawlSite).mockResolvedValue(crawled([page, failed]));
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'completed', result: { pages: [{ url: URL_HOME }, { url: failed.url }] } });
    expect(usage()).toEqual(USED);
    expect(settleCrawl).toHaveBeenCalledWith(VISITOR, DAY, 8);
  });

  it('si la IA no responde, entrega el respaldo y lo devuelve', async () => {
    aiModel.mockRejectedValue(new Error('503'));
    const id = await create();
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'completed', llmsTxt: { mode: 'fallback' } });
    expect(usage()).toEqual(RELEASED);
  });
});

describe('getFreeJob: trabajo atascado', () => {
  it('devuelve el uso una sola vez, al día de la reserva, aunque se consulte a la vez y varias veces', async () => {
    const id = await create();
    const jobs = await Promise.all([1, 2, 3].map(() => getFreeJob(id, VISITOR, STALE)));
    jobs.push(await getFreeJob(id, VISITOR, STALE));
    for (const job of jobs) expect(job).toMatchObject({ status: 'failed', errorCode: 'CRAWL_FAILED' });
    expect(usage()).toEqual(RELEASED);
    expect(store.usage.size).toBe(2);
  });

  it('no lo devuelve otra vez si el trabajo ya lo devolvió y se cortó antes de guardar el final', async () => {
    aiModel.mockRejectedValue(new Error('503'));
    const id = await create();
    store.cut = true;
    await run(id);
    expect(store.jobs.get(id)).toMatchObject({ status: 'running' });
    expect(usage()).toEqual(RELEASED);
    await getFreeJob(id, VISITOR, STALE);
    expect(usage()).toEqual(RELEASED);
  });

  it('no toca el uso de un trabajo en marcha, de otro visitante o del analizador', async () => {
    const id = await create();
    expect(await getFreeJob(id, VISITOR, new Date(START.getTime() + 60_000))).toMatchObject({ status: 'running' });
    expect(await getFreeJob(id, 'otro', STALE)).toBeNull();
    expect(await getFreeJob(await create('analyzer'), VISITOR, STALE)).toMatchObject({ status: 'failed' });
    expect(usage()).toEqual(USED);
  });
});
