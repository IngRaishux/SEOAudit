import type { PageMetricsValues } from './metrics';
import type { PageRow } from './rows';

type Translate = (path: string) => string;

export type ColumnGroup = 'base' | 'indexing' | 'openGraph' | 'content' | 'structuredData';

export interface PageColumn {
  id: string;
  /** null: la URL, siempre presente y no elegible */
  group: ColumnGroup | null;
  headerKey: string;
  /** Valor como texto, para el PDF. */
  text: (row: PageRow, t: Translate) => string;
  /** Valor para el XLSX: números como número y vacío si no hay dato. */
  xlsx: (row: PageRow, t: Translate) => string | number;
  /** Ancho relativo en el PDF; se reparte entre las columnas de la vista. */
  pdfWeight: number;
  xlsxWidth: number;
  align?: 'center';
}

const EMPTY = '—';

/** Columna con el valor declarado por la página, o guion si no lo declara. */
const textColumn = <Id extends string>(
  id: Id,
  group: ColumnGroup,
  headerKey: string,
  read: (row: PageRow) => string | null,
  size: Pick<PageColumn, 'pdfWeight' | 'xlsxWidth'>
) => ({ id, group, headerKey, text: (row: PageRow) => read(row) ?? EMPTY, xlsx: (row: PageRow) => read(row) ?? '', ...size });

const countColumn = <Id extends Exclude<keyof PageMetricsValues, 'schemaTypes'>>(id: Id) => ({
  id,
  group: 'content' as const,
  headerKey: `siteDetails.attributes.columns.${id}`,
  text: ({ metrics }: PageRow, t: Translate) => {
    if (metrics.status === 'recrawl') return t('siteDetails.attributes.recrawl');
    return metrics.status === 'ok' ? String(metrics[id]) : EMPTY;
  },
  xlsx: ({ metrics }: PageRow, t: Translate) => {
    if (metrics.status === 'recrawl') return t('siteDetails.attributes.recrawl');
    return metrics.status === 'ok' ? metrics[id] : '';
  },
  pdfWeight: 82,
  xlsxWidth: 16,
  align: 'center' as const,
});

/** Todas las columnas, en el orden en que se muestran. La tabla, el PDF y el XLSX salen de aquí. */
const CATALOG = [
  { id: 'url', group: null, headerKey: 'common.url', text: (row: PageRow) => row.url, xlsx: (row: PageRow) => row.url, pdfWeight: 135, xlsxWidth: 60 },
  textColumn('title', 'base', 'siteDetails.pageTitle', (row) => row.title, { pdfWeight: 115, xlsxWidth: 40 }),
  textColumn('description', 'base', 'siteDetails.description', (row) => row.description, { pdfWeight: 185, xlsxWidth: 60 }),
  textColumn('languages', 'base', 'siteDetails.hreflang.column', (row) => row.languagesText, { pdfWeight: 95, xlsxWidth: 30 }),
  {
    id: 'headings',
    group: 'base',
    headerKey: 'pages.headings',
    text: (row: PageRow) => (row.headingsCount > 0 ? String(row.headingsCount) : EMPTY),
    xlsx: (row: PageRow) => row.headingsCount,
    pdfWeight: 100,
    xlsxWidth: 14,
    align: 'center',
  },
  {
    id: 'status',
    group: 'base',
    headerKey: 'common.status',
    text: (row: PageRow) => (row.statusCode !== null ? String(row.statusCode) : EMPTY),
    xlsx: (row: PageRow) => row.statusCode ?? '',
    pdfWeight: 62,
    xlsxWidth: 10,
    align: 'center',
  },
  textColumn('canonical', 'indexing', 'siteDetails.attributes.columns.canonical', (row) => row.canonical, { pdfWeight: 135, xlsxWidth: 60 }),
  textColumn('robots', 'indexing', 'siteDetails.attributes.columns.robots', (row) => row.robots, { pdfWeight: 80, xlsxWidth: 24 }),
  {
    id: 'htmlLang',
    group: 'indexing',
    headerKey: 'siteDetails.attributes.columns.htmlLang',
    text: (row: PageRow, t: Translate) => row.htmlLang ?? (row.htmlLangCaptured ? EMPTY : t('siteDetails.attributes.recrawl')),
    xlsx: (row: PageRow, t: Translate) => row.htmlLang ?? (row.htmlLangCaptured ? '' : t('siteDetails.attributes.recrawl')),
    pdfWeight: 60,
    xlsxWidth: 16,
  },
  textColumn('ogTitle', 'openGraph', 'siteDetails.attributes.columns.ogTitle', (row) => row.ogTitle, { pdfWeight: 115, xlsxWidth: 40 }),
  textColumn('ogDescription', 'openGraph', 'siteDetails.attributes.columns.ogDescription', (row) => row.ogDescription, { pdfWeight: 185, xlsxWidth: 60 }),
  textColumn('ogImage', 'openGraph', 'siteDetails.attributes.columns.ogImage', (row) => row.ogImage, { pdfWeight: 135, xlsxWidth: 60 }),
  textColumn('ogUrl', 'openGraph', 'siteDetails.ogUrl.column', (row) => row.ogUrlText, { pdfWeight: 135, xlsxWidth: 60 }),
  countColumn('internalLinks'),
  countColumn('externalLinks'),
  countColumn('images'),
  countColumn('imagesWithoutAlt'),
  {
    id: 'schemaTypes',
    group: 'structuredData',
    headerKey: 'siteDetails.attributes.columns.schemaTypes',
    text: ({ metrics }: PageRow, t: Translate) => {
      if (metrics.status === 'recrawl') return t('siteDetails.attributes.recrawl');
      return (metrics.status === 'ok' && metrics.schemaTypes.join(', ')) || EMPTY;
    },
    xlsx: ({ metrics }: PageRow, t: Translate) => {
      if (metrics.status === 'recrawl') return t('siteDetails.attributes.recrawl');
      return metrics.status === 'ok' ? metrics.schemaTypes.join(', ') : '';
    },
    pdfWeight: 110,
    xlsxWidth: 36,
  },
] as const satisfies readonly PageColumn[];

export type ColumnId = (typeof CATALOG)[number]['id'];
export type PageColumnDef = PageColumn & { id: ColumnId };

const COLUMNS: readonly PageColumnDef[] = CATALOG;

export const SELECTABLE_COLUMNS = COLUMNS.filter((column) => column.group !== null);

/** Grupos del selector con sus columnas, en el orden del catálogo. */
export const COLUMN_GROUPS = [...new Set(SELECTABLE_COLUMNS.map((column) => column.group as ColumnGroup))].map((group) => ({
  group,
  columns: SELECTABLE_COLUMNS.filter((column) => column.group === group),
}));

/** Columnas de una selección: la URL primero y el resto en el orden del catálogo. */
export function resolveColumns(selected: readonly string[]): PageColumnDef[] {
  return COLUMNS.filter((column) => column.group === null || selected.includes(column.id));
}

/** Vista con la que abre la tabla. */
export const BASE_COLUMNS = COLUMNS.filter((column) => column.group === null || column.group === 'base');

/** Con más columnas (contando la URL) el PDF se vuelve difícil de leer y se sugiere XLSX. */
export const PDF_COMFORTABLE_COLUMNS = 8;
