import { describe, expect, it } from 'vitest';
import { t as translate } from '@/lib/i18n/ui';
import { BASE_COLUMNS, resolveColumns, SELECTABLE_COLUMNS } from './columns';
import { buildExportFileName, exportCells, exportHeaders, pdfColumnWidths } from './export';
import type { PageRow } from './rows';

const t = (path: string) => translate('es', path);

const attributes = {
  canonical: 'https://ejemplo.com/a',
  robots: 'index, follow',
  htmlLang: 'es-MX',
  htmlLangCaptured: true,
  ogTitle: 'Título social',
  ogDescription: null,
  ogImage: 'https://ejemplo.com/a.jpg',
  metrics: { status: 'ok', internalLinks: 12, externalLinks: 0, images: 4, imagesWithoutAlt: 2, schemaTypes: ['Hotel', 'WebSite'] },
} satisfies Partial<PageRow>;
const ALL_COLUMNS = resolveColumns(SELECTABLE_COLUMNS.map((column) => column.id));

const row: PageRow = {
  ...attributes,
  url: 'https://ejemplo.com/a',
  ogUrl: 'https://ejemplo.com/b',
  ogUrlStatus: 'mismatch',
  ogUrlText: 'https://ejemplo.com/b (no coincide con la URL)',
  title: 'Inicio',
  description: null,
  languages: ['es'],
  languagesText: 'es',
  headingsCount: 3,
  headings: ['a', 'b', 'c'],
  statusCode: 404,
  statusTone: 'error',
};

describe('buildExportFileName', () => {
  const date = new Date(2026, 10, 26);

  it('usa el dominio sin www y la fecha local', () => {
    expect(buildExportFileName('https://www.ejemplo.com/ruta', date, 'es', 'pdf')).toBe('paginas-ejemplo.com-2026-11-26.pdf');
    expect(buildExportFileName('https://ejemplo.com', date, 'es', 'xlsx')).toBe('paginas-ejemplo.com-2026-11-26.xlsx');
  });

  it('prefijo en inglés', () => {
    expect(buildExportFileName('https://ejemplo.com', date, 'en', 'pdf')).toBe('pages-ejemplo.com-2026-11-26.pdf');
  });

  it('URL inválida: limpia caracteres raros', () => {
    expect(buildExportFileName('ejemplo com/x', date, 'es', 'pdf')).toBe('paginas-ejemplo-com-x-2026-11-26.pdf');
  });
});

describe('columnas exportadas', () => {
  it('la vista base, sin og:url ni Acción', () => {
    expect(exportHeaders(BASE_COLUMNS, t)).toEqual([
      'URL',
      t('siteDetails.pageTitle'),
      'Descripción',
      'Idiomas',
      t('pages.headings'),
      t('common.status'),
    ]);
    expect(exportHeaders(ALL_COLUMNS, t)).not.toContain(t('sites.actions'));
  });

  it('solo los atributos elegidos, además de la URL', () => {
    const columns = resolveColumns(['ogDescription', 'canonical', 'ogTitle']);
    expect(exportHeaders(columns, t)).toEqual(['URL', 'Canonical', 'Título OG', 'Descripción OG']);
    expect(exportCells(row, columns, t)).toEqual(['https://ejemplo.com/a', 'https://ejemplo.com/a', 'Título social', '—']);
  });

  it('celdas con guion para valores vacíos', () => {
    expect(exportCells(row, BASE_COLUMNS, t)).toEqual(['https://ejemplo.com/a', 'Inicio', '—', 'es', '3', '404']);
    expect(exportCells({ ...row, title: null, headingsCount: 0, statusCode: null }, BASE_COLUMNS, t)).toEqual([
      'https://ejemplo.com/a',
      '—',
      '—',
      'es',
      '—',
      '—',
    ]);
  });

  it('og:url con su problema', () => {
    expect(exportCells(row, resolveColumns(['ogUrl']), t)[1]).toBe('https://ejemplo.com/b (no coincide con la URL)');
  });

  it('conteos: el cero se muestra, y sin datos piden volver a rastrear o salen con guion', () => {
    const columns = resolveColumns(['internalLinks', 'externalLinks', 'schemaTypes']);
    const recrawl = t('siteDetails.attributes.recrawl');
    expect(exportCells(row, columns, t).slice(1)).toEqual(['12', '0', 'Hotel, WebSite']);
    expect(exportCells({ ...row, metrics: { status: 'recrawl' } }, columns, t).slice(1)).toEqual([recrawl, recrawl, recrawl]);
    expect(exportCells({ ...row, metrics: { status: 'unavailable' } }, columns, t).slice(1)).toEqual(['—', '—', '—']);
  });

  it('idioma del HTML no capturado pide volver a rastrear', () => {
    const columns = resolveColumns(['htmlLang']);
    expect(exportCells({ ...row, htmlLang: null, htmlLangCaptured: false }, columns, t)[1]).toBe(t('siteDetails.attributes.recrawl'));
    expect(exportCells({ ...row, htmlLang: null }, columns, t)[1]).toBe('—');
  });
});

describe('pdfColumnWidths', () => {
  it.each([resolveColumns(['canonical']), BASE_COLUMNS, ALL_COLUMNS])('reparte todo el ancho útil (%#)', (...columns) => {
    const widths = pdfColumnWidths(columns, 785);
    expect(widths).toHaveLength(columns.length);
    expect(widths.reduce((a, b) => a + b, 0)).toBeCloseTo(785);
    expect(Math.min(...widths)).toBeGreaterThan(0);
  });
});

describe('archivos generados', () => {
  const rows: PageRow[] = Array.from({ length: 37 }, (_, i) => ({
    ...attributes,
    url: `https://ejemplo.com/pagina-${i + 1}`,
    ogUrl: i % 4 === 1 ? 'https://ejemplo.com/' : `https://ejemplo.com/pagina-${i + 1}`,
    ogUrlStatus: i % 4 === 1 ? 'mismatch' : 'match',
    ogUrlText: i % 4 === 1 ? 'https://ejemplo.com/ (no coincide con la URL)' : `https://ejemplo.com/pagina-${i + 1}`,
    title: `Página ${i + 1} — Hotel en Cancún`,
    description: i % 5 === 0 ? null : `Descripción larga de la página ${i + 1}. `.repeat(i % 3 === 0 ? 8 : 1).trim(),
    languages: ['es-MX', 'en-US', 'x-default'],
    languagesText: i % 4 === 0 ? 'es-MX, en-US, x-default (2 problema(s))' : 'es-MX, en-US, x-default',
    headingsCount: i % 6,
    headings: Array.from({ length: i % 6 }, (_, h) => `Encabezado ${h + 1}`),
    statusCode: i % 7 === 0 ? 404 : i % 9 === 0 ? 301 : 200,
    statusTone: i % 7 === 0 ? 'error' : i % 9 === 0 ? 'info' : 'success',
  }));
  const meta = { siteUrl: 'https://ejemplo.com', lang: 'es' as const, date: new Date(2026, 10, 26) };

  async function readSheet(columns: typeof BASE_COLUMNS, data = rows) {
    const { buildPagesXlsx } = await import('./export');
    const blob = await buildPagesXlsx(data, columns, meta, t);
    const { default: ExcelJS } = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await blob.arrayBuffer());
    return { blob, sheet: workbook.getWorksheet('Páginas')! };
  }

  async function saveSample(name: string, blob: Blob) {
    if (!process.env.EXPORT_SAMPLE_DIR) return;
    const { writeFile } = await import('node:fs/promises');
    await writeFile(`${process.env.EXPORT_SAMPLE_DIR}/${name}`, Buffer.from(await blob.arrayBuffer()));
  }

  it('XLSX de la vista base: encabezado + 37 filas con valores completos', async () => {
    const { blob, sheet } = await readSheet(BASE_COLUMNS);
    expect(sheet.rowCount).toBe(38);
    expect(sheet.getRow(1).values).toEqual([undefined, ...exportHeaders(BASE_COLUMNS, t), 'Lista de encabezados']);
    expect(sheet.getRow(5).getCell(3).value).toBe(rows[3].description); // descripción larga completa
    expect(sheet.getRow(4).getCell(6).value).toBe(200);
    expect(sheet.getRow(6).getCell(7).value).toBe('Encabezado 1 | Encabezado 2 | Encabezado 3 | Encabezado 4');
    await saveSample('base.xlsx', blob);
  });

  it('XLSX de atributos elegidos: solo esas columnas, con conteos numéricos', async () => {
    const { sheet } = await readSheet(resolveColumns(['canonical', 'internalLinks', 'externalLinks']));
    expect(sheet.rowCount).toBe(38);
    expect(sheet.getRow(1).values).toEqual([undefined, 'URL', 'Canonical', 'Enlaces internos', 'Enlaces externos']);
    expect(sheet.getRow(2).getCell(3).value).toBe(12);
    expect(sheet.getRow(2).getCell(4).value).toBe(0);
  });

  it('XLSX: volver a rastrear como texto y sin dato como celda vacía', async () => {
    const { sheet } = await readSheet(resolveColumns(['images']), [
      { ...row, metrics: { status: 'recrawl' } },
      { ...row, metrics: { status: 'unavailable' } },
    ]);
    expect(sheet.getRow(2).getCell(2).value).toBe(t('siteDetails.attributes.recrawl'));
    expect(sheet.getRow(3).getCell(2).value || null).toBeNull();
  });

  it.each([
    ['2-columnas', resolveColumns(['canonical'])],
    ['base', BASE_COLUMNS],
    ['todas', ALL_COLUMNS],
  ])('PDF de varias hojas: %s', async (name, columns) => {
    const { buildPagesPdf } = await import('./export');
    const blob = await buildPagesPdf(rows, columns, meta, t);
    const text = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    expect(text.startsWith('%PDF-')).toBe(true);
    expect((text.match(/\/Type \/Page\b/g) ?? []).length).toBeGreaterThan(1);
    await saveSample(`${name}.pdf`, blob);
  });
});
