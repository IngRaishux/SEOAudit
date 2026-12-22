import { BRAND_NAME } from '@/lib/brand';
import type { IFreeJob } from '@/lib/models/FreeJob';
import { formatMessage } from '@/lib/i18n/format';
import { translations, type Language } from '@/lib/i18n/ui';
import { pageIssues, type PageIssue } from './issues';
import { summarizePages, summarizeSite } from './jobs';

export { isValidEmail } from './email';

export interface FreeReport {
  lang: Language;
  /** Host del sitio analizado. */
  domain: string;
  date: Date;
  analyzed: number;
  sitemapTotal: number;
  withIssues: number;
  rows: { url: string; statusCode: number; issues: PageIssue[] }[];
}

/** Datos del reporte, solo a partir del análisis guardado en el servidor. */
export function buildFreeReport(job: Pick<IFreeJob, 'url' | 'result'>, lang: Language, date: Date = new Date()): FreeReport {
  const site = summarizeSite(job);
  const rows = summarizePages(job).map((page) => ({
    url: page.url,
    statusCode: page.statusCode,
    issues: pageIssues(page, site),
  }));
  return {
    lang,
    domain: new URL(job.url).host,
    date,
    analyzed: rows.length,
    sitemapTotal: Math.max(job.result?.sitemapTotal ?? 0, rows.length),
    withIssues: rows.filter((row) => row.issues.length > 0).length,
    rows,
  };
}

/** Textos del reporte ya resueltos: los comparten el PDF y el correo. */
export function reportSummary(report: FreeReport) {
  const t = translations[report.lang].freeReport;
  return {
    date: new Intl.DateTimeFormat(report.lang === 'es' ? 'es-MX' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(report.date),
    pages: formatMessage(t.pages, { analyzed: report.analyzed, total: report.sitemapTotal }),
    issues: formatMessage(t.withIssues, { count: report.withIssues }),
  };
}

export function reportFileName(report: FreeReport): string {
  const prefix = translations[report.lang].freeReport.filePrefix;
  return `${prefix}-${report.domain.replace(/[^a-zA-Z0-9.-]+/g, '-')}-${report.date.toISOString().slice(0, 10)}.pdf`;
}

/** Las fuentes estándar del PDF no cubren todo Unicode: la URL va codificada (ASCII). */
function asciiUrl(url: string): string {
  try {
    return new URL(url).href;
  } catch {
    return encodeURI(url);
  }
}

const MARGIN = 40;
const TEXT: [number, number, number] = [31, 41, 55];
const MUTED: [number, number, number] = [107, 114, 128];

export async function renderFreeReportPdf(report: FreeReport): Promise<Buffer> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const t = translations[report.lang].freeReport;
  const labels: Record<PageIssue, string> = translations[report.lang].home.freeTools.issueLabels;
  const summary = reportSummary(report);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const width = doc.internal.pageSize.getWidth() - MARGIN * 2;
  doc.setProperties({ title: `${t.title}: ${report.domain}`, creator: BRAND_NAME });
  doc.setFontSize(18).setTextColor(...TEXT);
  const heading: string[] = doc.splitTextToSize(`${t.title}: ${report.domain}`, width);
  doc.text(heading, MARGIN, 52);
  let y = 52 + (heading.length - 1) * 21 + 20;
  doc.setFontSize(10).setTextColor(...MUTED);
  for (const line of [`${BRAND_NAME} · ${summary.date}`, summary.pages, summary.issues]) {
    doc.text(line, MARGIN, y);
    y += 15;
  }

  autoTable(doc, {
    head: [[t.url, t.status, t.issues]],
    body: report.rows.map((row) => [
      asciiUrl(row.url),
      String(row.statusCode),
      row.issues.length ? row.issues.map((issue) => labels[issue]).join('\n') : t.noIssues,
    ]),
    startY: y + 6,
    margin: { left: MARGIN, right: MARGIN, bottom: 40 },
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak', valign: 'top', textColor: TEXT },
    headStyles: { fillColor: [229, 231, 235], textColor: TEXT, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: { 0: { cellWidth: width * 0.5 }, 1: { cellWidth: width * 0.12 }, 2: { cellWidth: width * 0.38 } },
    didDrawPage: () => {
      doc.setFontSize(9).setTextColor(...MUTED);
      doc.text(String(doc.getNumberOfPages()), MARGIN + width, doc.internal.pageSize.getHeight() - 18, { align: 'right' });
    },
  });

  return Buffer.from(doc.output('arraybuffer'));
}
