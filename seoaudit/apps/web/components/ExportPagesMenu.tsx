'use client';

import { useRef, useState } from 'react';
import { RiDownloadLine, RiFileExcel2Line, RiFilePdf2Line } from '@remixicon/react';
import type { PageRow } from '@/lib/sitePages/rows';
import { PDF_COMFORTABLE_COLUMNS, type PageColumnDef } from '@/lib/sitePages/columns';
import type { ExportFormat } from '@/lib/sitePages/export';
import { toastError } from '@/lib/toast';

type Translate = (path: string) => string;

interface ExportPagesMenuProps {
  /** Todas las filas de la vista, no solo las del bloque visible del paginador. */
  rows: PageRow[];
  /** Columnas que muestra la tabla. */
  columns: PageColumnDef[];
  siteUrl: string;
  lang: 'es' | 'en';
  t: Translate;
}

export function ExportPagesMenu({ rows, columns, siteUrl, lang, t }: ExportPagesMenuProps) {
  const [exporting, setExporting] = useState(false);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  async function handleExport(format: ExportFormat) {
    detailsRef.current?.removeAttribute('open');
    setExporting(true);
    try {
      // El módulo (y con él jsPDF o exceljs) se descarga solo al exportar
      const { exportPages } = await import('@/lib/sitePages/export');
      await exportPages(format, rows, columns, { siteUrl, lang }, t);
    } catch (error) {
      console.error('Export failed:', error);
      toastError(t('siteDetails.export.error'));
    } finally {
      setExporting(false);
    }
  }

  if (exporting) {
    return (
      <button type="button" className="btn btn-sm btn-outline" disabled>
        <span className="loading loading-spinner loading-xs" />
        {t('siteDetails.export.exporting')}
      </button>
    );
  }

  // En móvil el menú se ancla a la barra de acciones (relative): el botón puede caer en cualquier punto de la fila
  return (
    <details ref={detailsRef} className="dropdown static sm:relative sm:dropdown-end">
      <summary className="btn btn-sm btn-outline">
        <RiDownloadLine className="size-4" />
        {t('siteDetails.export.button')}
      </summary>
      <ul className="dropdown-content menu bg-base-100 rounded-box left-0 sm:left-auto z-20 w-48 p-2 shadow border border-base-300">
        <li>
          <button type="button" onClick={() => handleExport('pdf')}>
            <RiFilePdf2Line className="size-4" />
            {t('siteDetails.export.pdf')}
          </button>
        </li>
        <li>
          <button type="button" onClick={() => handleExport('xlsx')}>
            <RiFileExcel2Line className="size-4" />
            {t('siteDetails.export.xlsx')}
          </button>
        </li>
        {columns.length > PDF_COMFORTABLE_COLUMNS && (
          <li className="mt-1 border-t border-base-300 px-3 pt-2 text-xs text-base-content/70">
            {t('siteDetails.attributes.pdfWarning').replace('{{count}}', String(columns.length))}
          </li>
        )}
      </ul>
    </details>
  );
}
