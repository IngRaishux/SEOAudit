import type { NextRequest } from 'next/server';
import type { IFreeJob } from '@/lib/models/FreeJob';
import { getFreeJob } from '@/lib/repositories/freeJobRepository';
import { FREE_SESSION_COOKIE, verifyFreeSession } from './session';
import { visitorKey } from './visitor';

export type FreeJobAccess = { ok: true; job: IFreeJob; visitor: string } | { ok: false; code: 'FORBIDDEN' | 'NOT_FOUND' };

/** El trabajo gratuito solo lo ve quien lo lanzó: cookie firmada con ese jobId y la misma IP. */
export async function freeJobAccess(request: NextRequest, jobId: string): Promise<FreeJobAccess> {
  const visitor = visitorKey(request.headers);
  const session = verifyFreeSession(request.cookies.get(FREE_SESSION_COOKIE)?.value, visitor, process.env.AUTH_SECRET!);
  if (!session || session.jobId !== jobId) return { ok: false, code: 'FORBIDDEN' };
  const job = await getFreeJob(jobId, visitor);
  if (!job) return { ok: false, code: 'NOT_FOUND' };
  return { ok: true, job, visitor };
}
