import { RiErrorWarningLine } from '@remixicon/react';
import type { PageRow } from '@/lib/sitePages/rows';

type Translate = (path: string) => string;

/** Celda "URL OG" de la tabla de páginas: valor de og:url y aviso si falta o no coincide con la URL. */
export function OgUrlCell({ row, t }: { row: PageRow; t: Translate }) {
  if (row.ogUrlStatus === 'unknown') {
    return <span className="text-xs text-base-content/50">{t('siteDetails.ogUrl.recrawl')}</span>;
  }
  if (!row.ogUrl) {
    return <ProblemBadge label={t('siteDetails.ogUrl.missing')} help={t('siteDetails.ogUrl.missingHelp')} />;
  }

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
        <ProblemBadge label={t('siteDetails.ogUrl.mismatch')} help={t('siteDetails.ogUrl.mismatchHelp')} />
      )}
    </div>
  );
}

function ProblemBadge({ label, help }: { label: string; help: string }) {
  return (
    <span className="badge badge-warning badge-sm gap-1 h-auto py-0.5 whitespace-normal text-left" title={help}>
      <RiErrorWarningLine className="size-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

/** Aviso encima de la tabla con las páginas afectadas de todo el sitio; nada si no hay ninguna. */
export function OgUrlSummary({ rows, t }: { rows: PageRow[]; t: Translate }) {
  const problems = (
    [
      ['mismatch', 'summaryMismatch', 'mismatchHelp'],
      ['missing', 'summaryMissing', 'missingHelp'],
    ] as const
  )
    .map(([status, summary, help]) => ({ summary, help, count: rows.filter((row) => row.ogUrlStatus === status).length }))
    .filter(({ count }) => count > 0);
  if (problems.length === 0) return null;

  return (
    <div className="alert text-sm py-2 bg-base-200 border-base-300 mb-4">
      <RiErrorWarningLine className="size-5 text-warning" aria-hidden="true" />
      <ul className="space-y-1">
        {problems.map(({ summary, help, count }) => (
          <li key={summary}>
            <p>{t(`siteDetails.ogUrl.${summary}`).replace('{{count}}', String(count))}</p>
            <p className="text-base-content/60">{t(`siteDetails.ogUrl.${help}`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
