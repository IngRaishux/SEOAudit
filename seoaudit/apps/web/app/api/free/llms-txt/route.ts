import { after, NextResponse, type NextRequest } from 'next/server';
import { FREE_LIMITS, llmsTxtGlobalLimit } from '@/lib/free/config';
import { isValidEmail } from '@/lib/free/email';
import { disabledResponse, freeError } from '@/lib/free/http';
import { runLlmsTxtJob } from '@/lib/free/llmsTxtJob';
import { validatePublicUrl } from '@/lib/free/publicUrl';
import { resetsAt, utcDay } from '@/lib/free/quota';
import { FREE_LLMS_SESSION_COOKIE, FREE_SESSION_TTL_MS, signFreeSession } from '@/lib/free/session';
import { verifyTurnstile } from '@/lib/free/turnstile';
import { clientIp, visitorKey } from '@/lib/free/visitor';
import { createFreeJob } from '@/lib/repositories/freeJobRepository';
import {
  GLOBAL_VISITOR,
  releaseLlmsTxt,
  reserveCrawl,
  reserveLlmsTxt,
  settleCrawl,
} from '@/lib/repositories/freeUsageRepository';
import { upsertLead } from '@/lib/repositories/leadRepository';

export const runtime = 'nodejs';
// Rastreo de como mucho 10 páginas y una llamada a la IA acotada a 60 s: cabe en los 300 s del plan Hobby
export const maxDuration = 300;

/**
 * Pide un llms.txt. Las comprobaciones van de la más barata a la más cara: correo, URL, Turnstile y
 * cupos (del visitante, global y de rastreo). Si falla una reserva, se devuelven las anteriores.
 */
export async function POST(request: NextRequest) {
  const disabled = disabledResponse();
  if (disabled) return disabled;

  let body: { url?: unknown; email?: unknown; lang?: unknown; marketingConsent?: unknown; turnstileToken?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  if (!isValidEmail(email)) return freeError('INVALID_EMAIL', 400);

  const validation = await validatePublicUrl(typeof body?.url === 'string' ? body.url : '');
  if (!validation.ok) return freeError('INVALID_URL', 400, { reason: validation.error });

  const ip = clientIp(request.headers);
  const token = typeof body?.turnstileToken === 'string' ? body.turnstileToken : null;
  if (!(await verifyTurnstile(token, ip))) return freeError('TURNSTILE_FAILED', 403);

  try {
    const secret = process.env.AUTH_SECRET!;
    const visitor = visitorKey(request.headers, secret);
    const now = new Date();
    const day = utcDay(now);
    const limitReached = (code: 'LLMS_TXT_LIMIT' | 'QUOTA_EXCEEDED') =>
      freeError(code, 429, { resetsAt: resetsAt(now).toISOString() });

    if (!(await reserveLlmsTxt(visitor, day))) return limitReached('LLMS_TXT_LIMIT');
    if (!(await reserveLlmsTxt(GLOBAL_VISITOR, day, llmsTxtGlobalLimit()))) {
      await releaseLlmsTxt(visitor, day);
      return limitReached('LLMS_TXT_LIMIT');
    }
    const releaseGenerator = () =>
      Promise.all([releaseLlmsTxt(visitor, day), releaseLlmsTxt(GLOBAL_VISITOR, day)]).catch(() => undefined);

    const reserved = await reserveCrawl(visitor, day, FREE_LIMITS.crawlPages, FREE_LIMITS.llmsTxtPages);
    if (reserved === 0) {
      await releaseGenerator();
      return limitReached('QUOTA_EXCEEDED');
    }

    const url = validation.url.href;
    let jobId: string;
    try {
      jobId = await createFreeJob(url, visitor, now, 'llms-txt');
    } catch (error) {
      await Promise.all([settleCrawl(visitor, day, reserved).catch(() => undefined), releaseGenerator()]);
      throw error;
    }

    const lang = body?.lang === 'en' ? 'en' : 'es';
    const marketingConsent = body?.marketingConsent === true;
    // El contacto no bloquea el llms.txt: si no se guarda, se registra y se sigue
    await upsertLead({ email, domain: validation.url.hostname, lang, marketingConsent, source: 'free_llms_txt' }, now).catch((error) =>
      console.error('llms.txt: could not save lead', error),
    );

    after(() => runLlmsTxtJob({ jobId, url, visitor, day, reserved }));

    const response = NextResponse.json({ jobId, reserved });
    response.cookies.set(
      FREE_LLMS_SESSION_COOKIE,
      signFreeSession({ jobId, visitor, exp: Date.now() + FREE_SESSION_TTL_MS }, secret),
      {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/api/free/llms-txt',
        maxAge: FREE_SESSION_TTL_MS / 1000,
      },
    );
    return response;
  } catch (error) {
    console.error('llms.txt start error', error);
    return freeError('SERVER_ERROR', 500);
  }
}
