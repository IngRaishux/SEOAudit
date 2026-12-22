import { NextResponse, type NextRequest } from 'next/server';
import { freeToolsEnabled } from '@/lib/free/config';
import { freeJobAccess, type FreeJobAccess } from '@/lib/free/guard';
import { resetsAt, utcDay } from '@/lib/free/quota';
import { buildFreeReport, isValidEmail, renderFreeReportPdf, reportFileName, type FreeReport } from '@/lib/free/report';
import type { FreeReportErrorCode } from '@/lib/free/types';
import { sendMail } from '@/lib/mail/mailer';
import { freeReportEmail } from '@/lib/mail/templates/freeReport';
import { claimFreeReport, unclaimFreeReport } from '@/lib/repositories/freeJobRepository';
import { releaseReport, reserveReport } from '@/lib/repositories/freeUsageRepository';
import { upsertLead } from '@/lib/repositories/leadRepository';

export const runtime = 'nodejs';
export const maxDuration = 60;

const reportError = (code: FreeReportErrorCode, status: number, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ code, ...extra }, { status });

async function sendReport(report: FreeReport, to: string): Promise<boolean> {
  try {
    const content = await renderFreeReportPdf(report);
    const result = await sendMail({
      to,
      ...freeReportEmail(report),
      attachments: [{ filename: reportFileName(report), content, contentType: 'application/pdf' }],
    });
    return result.sent;
  } catch (error) {
    console.error('Free report failed', error);
    return false;
  }
}

/** Envía por correo el PDF del análisis del visitante, armado solo con los datos del servidor. */
export async function POST(request: NextRequest) {
  if (!freeToolsEnabled()) return reportError('DISABLED', 404);

  let body: { jobId?: unknown; email?: unknown; lang?: unknown; marketingConsent?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (typeof body?.jobId !== 'string') return reportError('EXPIRED', 404);

  let access: FreeJobAccess;
  try {
    access = await freeJobAccess(request, body.jobId);
  } catch (error) {
    console.error('Free report: could not read job', error);
    return reportError('SERVER_ERROR', 500);
  }
  if (!access.ok) return access.code === 'FORBIDDEN' ? reportError('FORBIDDEN', 403) : reportError('EXPIRED', 404);
  const { job, visitor } = access;
  if (job.status !== 'completed') return reportError('NOT_READY', 409);

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (!isValidEmail(email)) return reportError('INVALID_EMAIL', 400);
  const lang = body.lang === 'en' ? 'en' : 'es';
  const marketingConsent = body.marketingConsent === true;

  const now = new Date();
  const day = utcDay(now);
  const unclaim = () =>
    unclaimFreeReport(job._id).catch((error) => console.error('Free report: could not unclaim job', error));

  // Se marca antes de reservar y enviar: dos peticiones simultáneas no envían dos veces
  try {
    if (!(await claimFreeReport(job._id, now))) return reportError('ALREADY_SENT', 409);
  } catch (error) {
    console.error('Free report: could not claim job', error);
    return reportError('SERVER_ERROR', 500);
  }
  try {
    if (!(await reserveReport(visitor, day))) {
      await unclaim();
      return reportError('REPORT_LIMIT', 429, { resetsAt: resetsAt(now).toISOString() });
    }
  } catch (error) {
    await unclaim();
    console.error('Free report: could not reserve quota', error);
    return reportError('SERVER_ERROR', 500);
  }

  const report = buildFreeReport(job, lang, now);
  if (!(await sendReport(report, email))) {
    await unclaim();
    await releaseReport(visitor, day).catch((error) => console.error('Free report: could not release quota', error));
    return reportError('MAIL_FAILED', 502);
  }

  // El correo ya salió: si falla el guardado se registra, pero no se le dice al visitante que falló el envío
  await upsertLead({ email, domain: report.domain, lang, marketingConsent }, now).catch((error) =>
    console.error('Free report: could not save lead', error),
  );
  return NextResponse.json({ sent: true });
}
