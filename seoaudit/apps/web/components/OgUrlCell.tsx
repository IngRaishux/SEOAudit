import { RiErrorWarningLine } from '@remixicon/react';
import type { PageRow } from '@/lib/sitePages/rows';

type Translate = (path: string) => string;

/** Celda "URL OG" de la tabla de páginas: valor de og:url y aviso si no coincide con la URL. */
export function OgUrlCell({ row, t }: { row: PageRow; t: Translate }) {
  if (row.ogUrlStatus === 'unknown') {
    return <span className="text-xs text-base-content/50">{t('siteDetails.ogUrl.recrawl')}</span>;
  }
  if (!row.ogUrl) return <>—</>;

  return (
    <div className="space-y-1">
      {/* El valor viene del sitio rastreado: solo se enlaza si es una URL web absoluta */}
      {/^https?:\/\//i.test(row.ogUrl) ? (
        <a
          href={row.ogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline break-all line-clamp-2"
          title={row.ogUrl}
        >
          {row.ogUrl}
        </a>
      ) : (
        <span className="break-all line-clamp-2" title={row.ogUrl}>
          {row.ogUrl}
        </span>
      )}
      {row.ogUrlStatus === 'mismatch' && (
        <span
          className="badge badge-warning badge-sm gap-1 h-auto py-0.5 whitespace-normal text-left"
          title={t('siteDetails.ogUrl.mismatchHelp')}
        >
          <RiErrorWarningLine className="size-3 shrink-0" aria-hidden="true" />
          {t('siteDetails.ogUrl.mismatch')}
        </span>
      )}
    </div>
  );
}

/** Aviso encima de la tabla con las páginas afectadas de todo el sitio; nada si no hay ninguna. */
export function OgUrlSummary({ rows, t }: { rows: PageRow[]; t: Translate }) {
  const count = rows.filter((row) => row.ogUrlStatus === 'mismatch').length;
  if (count === 0) return null;
  return (
    <div className="alert text-sm py-2 bg-base-200 border-base-300 mb-4">
      <RiErrorWarningLine className="size-5 text-warning" aria-hidden="true" />
      <div>
        <p>{t('siteDetails.ogUrl.summary').replace('{{count}}', String(count))}</p>
        <p className="text-base-content/60">{t('siteDetails.ogUrl.mismatchHelp')}</p>
      </div>
    </div>
  );
}
