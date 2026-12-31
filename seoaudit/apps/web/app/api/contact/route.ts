import { NextResponse, type NextRequest } from 'next/server';
import { contactFormEnabled, contactInbox } from '@/lib/contact/config';
import { parseContactInput, type ContactErrorCode } from '@/lib/contact/input';
import { utcDay } from '@/lib/free/quota';
import { verifyTurnstile } from '@/lib/free/turnstile';
import { clientIp, visitorKey } from '@/lib/free/visitor';
import { sendMail } from '@/lib/mail/mailer';
import { contactEmail } from '@/lib/mail/templates/contact';
import { releaseContact, reserveContact } from '@/lib/repositories/freeUsageRepository';

export const runtime = 'nodejs';
export const maxDuration = 60;

const contactError = (code: ContactErrorCode, status: number, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ code, ...extra }, { status });

/**
 * Envía por correo un mensaje del formulario de contacto. El mensaje y el correo del visitante no se
 * guardan ni se escriben en los logs.
 */
export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const input = parseContactInput(body);
  // El robot recibe la misma respuesta que un envío correcto
  if (input.status === 'trap') return NextResponse.json({ ok: true });
  if (input.status === 'invalid') return contactError('INVALID', 400, { fields: input.fields });

  // La página no muestra el formulario en este caso: es solo una defensa
  if (!contactFormEnabled()) return contactError('UNAVAILABLE', 503);

  const { token, lang } = body as { token?: unknown; lang?: unknown };
  if (!(await verifyTurnstile(typeof token === 'string' ? token : null, clientIp(request.headers)))) {
    return contactError('FORBIDDEN', 403);
  }

  const now = new Date();
  const day = utcDay(now);
  let visitor: string;
  try {
    visitor = visitorKey(request.headers);
    if (!(await reserveContact(visitor, day))) return contactError('LIMIT', 429);
  } catch (error) {
    console.error('Contact: could not reserve quota', error);
    return contactError('UNAVAILABLE', 503);
  }

  const result = await sendMail({
    to: contactInbox(),
    replyTo: input.data.email,
    ...contactEmail(input.data, lang === 'en' ? 'en' : 'es', now),
  });
  if (!result.sent) {
    await releaseContact(visitor, day).catch((error) => console.error('Contact: could not release quota', error));
    return contactError('MAIL_FAILED', 502);
  }
  return NextResponse.json({ ok: true });
}
