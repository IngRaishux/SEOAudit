import type { NextRequest } from 'next/server';
import type { FreeJobTool, IFreeJob } from '@/lib/models/FreeJob';
import { getFreeJob } from '@/lib/repositories/freeJobRepository';
import { FREE_LLMS_SESSION_COOKIE, FREE_SESSION_COOKIE, verifyFreeSession } from './session';
import { visitorKey } from './visitor';

export type FreeJobAccess = { ok: true; job: IFreeJob; visitor: string } | { ok: false; code: 'FORBIDDEN' | 'NOT_FOUND' };

/** Cookie de sesión de cada herramienta. */
export const FREE_TOOL_COOKIES: Record<FreeJobTool, string> = {
  analyzer: FREE_SESSION_COOKIE,
  'llms-txt': FREE_LLMS_SESSION_COOKIE,
};

/**
 * El trabajo gratuito solo lo ve quien lo lanzó: cookie firmada de su herramienta con ese jobId y la
 * misma IP. Un trabajo de otra herramienta no se sirve: la API del analizador no expone un llms.txt.
 */
export async function freeJobAccess(request: NextRequest, jobId: string, tool: FreeJobTool = 'analyzer'): Promise<FreeJobAccess> {
  const visitor = visitorKey(request.headers);
  const session = verifyFreeSession(request.cookies.get(FREE_TOOL_COOKIES[tool])?.value, visitor, process.env.AUTH_SECRET!);
  if (!session || session.jobId !== jobId) return { ok: false, code: 'FORBIDDEN' };
  const job = await getFreeJob(jobId, visitor);
  if (!job || (job.tool ?? 'analyzer') !== tool) return { ok: false, code: 'NOT_FOUND' };
  return { ok: true, job, visitor };
}
