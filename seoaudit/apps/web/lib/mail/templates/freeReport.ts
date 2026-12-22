import { reportSummary, type FreeReport } from '@/lib/free/report';
import { formatMessage } from '@/lib/i18n/format';
import { translations } from '@/lib/i18n/ui';
import { escapeHtml } from './escapeHtml';

/** Correo del reporte gratuito; el PDF va adjunto. Sin enlaces de seguimiento. */
export function freeReportEmail(report: FreeReport) {
  const t = translations[report.lang].freeReport;
  const { pages, issues } = reportSummary(report);
  const subject = formatMessage(t.email.subject, { domain: report.domain });
  const body = formatMessage(t.email.body, { domain: report.domain });

  const text = [body, '', `- ${pages}`, `- ${issues}`, '', t.email.ignore].join('\n');
  const html = `<!doctype html>
<html lang="${report.lang}">
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;">
      <tr><td style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:20px;">${escapeHtml(t.email.heading)}</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;">${escapeHtml(body)}</p>
        <ul style="margin:0 0 24px;padding-left:20px;font-size:15px;line-height:1.6;">
          <li>${escapeHtml(pages)}</li>
          <li>${escapeHtml(issues)}</li>
        </ul>
        <p style="margin:0;font-size:13px;color:#52525b;">${escapeHtml(t.email.ignore)}</p>
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
