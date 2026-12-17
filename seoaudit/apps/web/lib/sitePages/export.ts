import { PDF_COMFORTABLE_COLUMNS, type PageColumnDef } from './columns';
import { hasOgUrlProblem, type PageRow, type StatusTone } from './rows';

type Translate = (path: string) => string;

export type ExportFormat = 'pdf' | 'xlsx';

export interface ExportMeta {
  siteUrl: string;
  lang: 'es' | 'en';
  /** Fecha de exportación; se inyecta para poder probar el nombre del archivo. */
  date?: Date;
}

export function exportHeaders(columns: PageColumnDef[], t: Translate): string[] {
  return columns.map((column) => t(column.headerKey));
}

/** Celdas de texto de una fila, en el orden de las columnas. */
export function exportCells(row: PageRow, columns: PageColumnDef[], t: Translate): string[] {
  return columns.map((column) => column.text(row, t));
}

/** Reparte el ancho útil de la hoja entre las columnas según su peso. */
export function pdfColumnWidths(columns: PageColumnDef[], available: number): number[] {
  const total = columns.reduce((sum, column) => sum + column.pdfWeight, 0);
  return columns.map((column) => (available * column.pdfWeight) / total);
}

function localDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function siteHost(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname.replace(/^www\./, '');
  } catch {
    return siteUrl.replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9.-]+/g, '-');
  }
}

/** paginas-ejemplo.com-2026-11-26.pdf (pages-… en inglés). */
export function buildExportFileName(siteUrl: string, date: Date, lang: 'es' | 'en', format: ExportFormat): string {
  const prefix = lang === 'en' ? 'pages' : 'paginas';
  return `${prefix}-${siteHost(siteUrl)}-${localDate(date)}.${format}`;
}

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

// Mismos tonos que los distintivos badge-success / badge-error / badge-info de la tabla
const STATUS_COLORS: Record<StatusTone, [number, number, number]> = {
  success: [34, 197, 94],
  error: [239, 68, 68],
  info: [14, 165, 233],
};
// Equivale al distintivo badge-warning
const WARNING_TEXT: [number, number, number] = [180, 83, 9];
const HEADER_FILL: [number, number, number] = [229, 231, 235];
const LINK_TEXT: [number, number, number] = [37, 99, 235];
const PDF_MARGIN_X = 28;

/** PDF horizontal con el formato de la tabla. jsPDF se carga solo al exportar. */
export async function buildPagesPdf(
  rows: PageRow[],
  columns: PageColumnDef[],
  meta: ExportMeta,
  t: Translate
): Promise<Blob> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const date = meta.date ?? new Date();
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const title = `${t('siteDetails.export.pdfTitle')}: ${meta.siteUrl}`;
  const subtitle = `${date.toLocaleDateString(meta.lang === 'en' ? 'en-US' : 'es-MX')} · ${rows.length} ${t('siteDetails.export.pagesCount')}`;
  const widths = pdfColumnWidths(columns, doc.internal.pageSize.getWidth() - PDF_MARGIN_X * 2);

  autoTable(doc, {
    head: [exportHeaders(columns, t)],
    body: rows.map((row) => exportCells(row, columns, t)),
    startY: 64,
    margin: { top: 64, left: PDF_MARGIN_X, right: PDF_MARGIN_X, bottom: 32 },
    showHead: 'everyPage',
    styles: {
      // Con muchas columnas, letra y relleno menores para que quepa más texto por línea
      ...(columns.length > PDF_COMFORTABLE_COLUMNS ? { fontSize: 6, cellPadding: 2 } : { fontSize: 8, cellPadding: 4 }),
      overflow: 'linebreak',
      valign: 'top',
      textColor: [31, 41, 55],
    },
    headStyles: { fillColor: HEADER_FILL, textColor: [31, 41, 55], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: Object.fromEntries(
      columns.map((column, i) => [
        i,
        {
          cellWidth: widths[i],
          ...(column.align && { halign: column.align }),
          ...(column.id === 'url' && { textColor: LINK_TEXT }),
        },
      ])
    ),
    didParseCell: (data) => {
      if (data.section !== 'body') return;
      const row = rows[data.row.index];
      const columnId = columns[data.column.index]?.id;
      if (columnId === 'ogUrl' && row && hasOgUrlProblem(row.ogUrlStatus)) {
        data.cell.styles.textColor = WARNING_TEXT;
        data.cell.styles.fontStyle = 'bold';
      }
      if (columnId !== 'status') return;
      if (!row || row.statusCode === null) return;
      data.cell.styles.fillColor = STATUS_COLORS[row.statusTone];
      data.cell.styles.textColor = [255, 255, 255];
      data.cell.styles.fontStyle = 'bold';
    },
    didDrawPage: () => {
      doc.setFontSize(13);
      doc.setTextColor(31, 41, 55);
      doc.text(title, 28, 32);
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(subtitle, 28, 48);
      const pageNumber = doc.getNumberOfPages();
      doc.text(String(pageNumber), doc.internal.pageSize.getWidth() - 28, doc.internal.pageSize.getHeight() - 14, {
        align: 'right',
      });
    },
  });

  return doc.output('blob');
}

/** XLSX con una fila por página y valores completos. exceljs se carga solo al exportar. */
export async function buildPagesXlsx(
  rows: PageRow[],
  columns: PageColumnDef[],
  meta: ExportMeta,
  t: Translate
): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs');
  const date = meta.date ?? new Date();
  const workbook = new ExcelJS.Workbook();
  workbook.created = date;
  const sheet = workbook.addWorksheet(t('siteDetails.export.sheetName'), {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  // La lista completa solo acompaña a la columna que la resume
  const withHeadingsList = columns.some((column) => column.id === 'headings');
  sheet.columns = [
    ...columns.map((column) => ({ header: t(column.headerKey), width: column.xlsxWidth })),
    ...(withHeadingsList ? [{ header: t('siteDetails.export.headingsList'), width: 80 }] : []),
  ];

  for (const row of rows) {
    sheet.addRow([
      ...columns.map((column) => column.xlsx(row, t)),
      ...(withHeadingsList ? [row.headings.join(' | ')] : []),
    ]);
  }

  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columnCount } };

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/** Genera el archivo con las columnas de la vista y lo descarga en el navegador. */
export async function exportPages(
  format: ExportFormat,
  rows: PageRow[],
  columns: PageColumnDef[],
  meta: ExportMeta,
  t: Translate
): Promise<void> {
  const date = meta.date ?? new Date();
  const build = format === 'pdf' ? buildPagesPdf : buildPagesXlsx;
  const blob = await build(rows, columns, { ...meta, date }, t);
  download(blob, buildExportFileName(meta.siteUrl, date, meta.lang, format));
}
