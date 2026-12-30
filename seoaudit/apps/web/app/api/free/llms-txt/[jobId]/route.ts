import { NextResponse, type NextRequest } from 'next/server';
import { freeJobAccess } from '@/lib/free/guard';
import { disabledResponse, freeError } from '@/lib/free/http';
import type { FreeLlmsTxtStatus } from '@/lib/free/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Progreso de un llms.txt pedido y, al terminar, el archivo. Solo para el visitante que lo pidió. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  const disabled = disabledResponse();
  if (disabled) return disabled;

  const { jobId } = await params;
  try {
    const access = await freeJobAccess(request, jobId, 'llms-txt');
    if (!access.ok) return freeError(access.code, access.code === 'FORBIDDEN' ? 403 : 404);

    const { job } = access;
    // El rastreo puede terminar antes que la IA: el trabajo solo está listo con el archivo guardado
    const body: FreeLlmsTxtStatus = {
      status: job.status,
      processed: job.processed,
      total: job.total,
      error: job.errorCode,
      result: job.status === 'completed' && job.llmsTxt ? job.llmsTxt : null,
    };
    return NextResponse.json(body);
  } catch (error) {
    console.error('llms.txt status error', error);
    return freeError('SERVER_ERROR', 500);
  }
}
