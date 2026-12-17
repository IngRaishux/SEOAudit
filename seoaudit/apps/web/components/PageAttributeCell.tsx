import type { ReactNode } from 'react';
import type { ColumnId } from '@/lib/sitePages/columns';
import type { PageMetricsValues } from '@/lib/sitePages/metrics';
import type { PageRow } from '@/lib/sitePages/rows';
import { OgUrlCell } from './OgUrlCell';

type Translate = (path: string) => string;

interface CellContext {
  row: PageRow;
  /** La celda de idiomas necesita el sitio completo: la arma la tabla. */
  languages: ReactNode;
  t: Translate;
}

const URL_CELL = 'min-w-40 max-w-52';
const STATUS_BADGE = { success: 'badge-success', error: 'badge-error', info: 'badge-info' } as const;

const count = (key: Exclude<keyof PageMetricsValues, 'schemaTypes'>) => ({
  className: 'text-base-content/70 text-center',
  render: ({ row: { metrics }, t }: CellContext) => {
    if (metrics.status === 'recrawl') return <Recrawl t={t} />;
    return metrics.status === 'ok' ? metrics[key] : '—';
  },
});

// Record completo: una columna nueva en el catálogo sin celda aquí no compila
const CELLS: Record<ColumnId, { className: string; render: (context: CellContext) => ReactNode }> = {
  url: { className: `text-primary ${URL_CELL}`, render: ({ row }) => <Value value={row.url} /> },
  title: { className: 'text-base-content min-w-36 max-w-48', render: ({ row }) => <Value value={row.title} /> },
  description: { className: 'text-base-content/80 min-w-48 max-w-64', render: ({ row }) => <Value value={row.description} /> },
  languages: { className: 'align-top', render: ({ languages }) => languages },
  headings: {
    className: 'text-base-content/70 text-center',
    render: ({ row }) => (row.headingsCount > 0 ? <span title={row.headings.join('\n')}>{row.headingsCount}</span> : '—'),
  },
  status: {
    className: 'text-center',
    render: ({ row }) => <span className={`badge ${STATUS_BADGE[row.statusTone]}`}>{row.statusCode || '—'}</span>,
  },
  canonical: { className: `text-base-content/80 ${URL_CELL}`, render: ({ row }) => <Value value={row.canonical} /> },
  robots: { className: 'text-base-content/80 min-w-28 max-w-48', render: ({ row }) => <Value value={row.robots} /> },
  htmlLang: {
    className: 'text-base-content/80',
    render: ({ row, t }) => (row.htmlLangCaptured ? <Value value={row.htmlLang} /> : <Recrawl t={t} />),
  },
  ogTitle: { className: 'text-base-content min-w-36 max-w-48', render: ({ row }) => <Value value={row.ogTitle} /> },
  ogDescription: { className: 'text-base-content/80 min-w-48 max-w-64', render: ({ row }) => <Value value={row.ogDescription} /> },
  ogImage: { className: `text-base-content/80 ${URL_CELL}`, render: ({ row }) => <Value value={row.ogImage} /> },
  ogUrl: { className: `text-base-content/80 ${URL_CELL}`, render: ({ row, t }) => <OgUrlCell row={row} t={t} /> },
  internalLinks: count('internalLinks'),
  externalLinks: count('externalLinks'),
  images: count('images'),
  imagesWithoutAlt: count('imagesWithoutAlt'),
  schemaTypes: {
    className: 'text-base-content/80 min-w-32 max-w-52',
    render: ({ row: { metrics }, t }) => {
      if (metrics.status === 'recrawl') return <Recrawl t={t} />;
      return <Value value={metrics.status === 'ok' ? metrics.schemaTypes.join(', ') : null} />;
    },
  },
};

export function PageAttributeCell({ column, ...context }: CellContext & { column: ColumnId }) {
  const { className, render } = CELLS[column];
  return <td className={className}>{render(context)}</td>;
}

/** Texto recortado a dos líneas. Viene del sitio rastreado: solo se enlaza si es una URL web absoluta. */
function Value({ value }: { value: string | null }) {
  if (!value) return '—';
  if (/^https?:\/\/\S+$/i.test(value)) {
    return (
      <a href={value} target="_blank" rel="noopener noreferrer" className="hover:underline break-all line-clamp-2" title={value}>
        {value}
      </a>
    );
  }
  return (
    <span className="line-clamp-2 [overflow-wrap:anywhere]" title={value}>
      {value}
    </span>
  );
}

function Recrawl({ t }: { t: Translate }) {
  return <span className="text-xs text-base-content/50">{t('siteDetails.attributes.recrawl')}</span>;
}
