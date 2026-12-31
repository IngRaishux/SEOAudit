import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runLlmsTxtJob } from '@/lib/free/llmsTxtJob';
import { validatePublicUrl } from '@/lib/free/publicUrl';
import { verifyTurnstile } from '@/lib/free/turnstile';
import { createFreeJob } from '@/lib/repositories/freeJobRepository';
import { releaseLlmsTxt, reserveCrawl, reserveLlmsTxt, settleCrawl } from '@/lib/repositories/freeUsageRepository';
import { POST } from './route';

vi.mock('next/server', async (original) => ({ ...(await original<typeof import('next/server')>()), after: (task: () => unknown) => task() }));
vi.mock('@/lib/free/llmsTxtJob', () => ({ runLlmsTxtJob: vi.fn() }));
vi.mock('@/lib/free/publicUrl', () => ({ validatePublicUrl: vi.fn() }));
vi.mock('@/lib/free/turnstile', () => ({ verifyTurnstile: vi.fn() }));
vi.mock('@/lib/repositories/freeJobRepository', () => ({ createFreeJob: vi.fn() }));
vi.mock('@/lib/repositories/leadRepository', () => ({ upsertLead: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/lib/repositories/freeUsageRepository', () => ({
  GLOBAL_VISITOR: 'global',
  reserveLlmsTxt: vi.fn(),
  releaseLlmsTxt: vi.fn(),
  reserveCrawl: vi.fn(),
  settleCrawl: vi.fn(),
}));

const post = () =>
  POST(
    new NextRequest('http://localhost/api/free/llms-txt', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.7' },
      body: JSON.stringify({ url: 'https://ejemplo.com', email: 'ana@ejemplo.com', lang: 'es', turnstileToken: 'token' }),
    }),
  );

/** Visitante y día con los que se hizo la primera reserva. */
const reservedBy = () => vi.mocked(reserveLlmsTxt).mock.calls[0].slice(0, 2) as [string, string];

beforeEach(() => {
  vi.stubEnv('FREE_TOOLS_ENABLED', 'true');
  vi.stubEnv('AUTH_SECRET', 'secreto');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.mocked(validatePublicUrl).mockResolvedValue({ ok: true, url: new URL('https://ejemplo.com/') } as Awaited<ReturnType<typeof validatePublicUrl>>);
  vi.mocked(verifyTurnstile).mockResolvedValue(true);
  vi.mocked(reserveLlmsTxt).mockReset().mockResolvedValue(true);
  vi.mocked(releaseLlmsTxt).mockResolvedValue();
  vi.mocked(reserveCrawl).mockResolvedValue(10);
  vi.mocked(settleCrawl).mockResolvedValue();
  vi.mocked(createFreeJob).mockResolvedValue('trabajo');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('POST /api/free/llms-txt: reservas', () => {
  it('con cupo, lanza el trabajo y no devuelve nada', async () => {
    const res = await post();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ jobId: 'trabajo', reserved: 10 });
    const [visitor, day] = reservedBy();
    expect(runLlmsTxtJob).toHaveBeenCalledWith({ jobId: 'trabajo', url: 'https://ejemplo.com/', visitor, day, reserved: 10 });
    expect(releaseLlmsTxt).not.toHaveBeenCalled();
    expect(settleCrawl).not.toHaveBeenCalled();
  });

  it('sin cupo del visitante, no hay nada que devolver', async () => {
    vi.mocked(reserveLlmsTxt).mockResolvedValueOnce(false);
    const res = await post();
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ code: 'LLMS_TXT_LIMIT', resetsAt: expect.any(String) });
    expect(reserveLlmsTxt).toHaveBeenCalledTimes(1);
    expect(releaseLlmsTxt).not.toHaveBeenCalled();
    expect(reserveCrawl).not.toHaveBeenCalled();
  });

  it('sin cupo global, devuelve solo el del visitante', async () => {
    vi.mocked(reserveLlmsTxt).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const res = await post();
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ code: 'LLMS_TXT_LIMIT' });
    expect(vi.mocked(releaseLlmsTxt).mock.calls).toEqual([reservedBy()]);
    expect(reserveCrawl).not.toHaveBeenCalled();
  });

  it('sin cupo de rastreo, devuelve el del visitante y el global', async () => {
    vi.mocked(reserveCrawl).mockResolvedValue(0);
    const res = await post();
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ code: 'QUOTA_EXCEEDED' });
    const [visitor, day] = reservedBy();
    expect(vi.mocked(releaseLlmsTxt).mock.calls).toEqual([[visitor, day], ['global', day]]);
    expect(createFreeJob).not.toHaveBeenCalled();
  });

  it('si no se puede crear el trabajo, devuelve también las páginas de rastreo', async () => {
    vi.mocked(createFreeJob).mockRejectedValue(new Error('Mongo'));
    const res = await post();
    expect(res.status).toBe(500);
    const [visitor, day] = reservedBy();
    expect(settleCrawl).toHaveBeenCalledWith(visitor, day, 10);
    expect(vi.mocked(releaseLlmsTxt).mock.calls).toEqual([[visitor, day], ['global', day]]);
    expect(runLlmsTxtJob).not.toHaveBeenCalled();
  });
});
