'use client';

import { useEffect, useState } from 'react';
import { RiCheckLine, RiDownloadLine, RiFileCopyLine } from '@remixicon/react';
import { translations, type Language } from '@/lib/i18n/ui';
import { copyText, downloadText } from './fileActions';

/** Archivo generado completo, con "Copiar" y "Descargar". */
export function FileOutput({ lang, fileName, content }: { lang: Language; fileName: string; content: string }) {
  const t = translations[lang].tools;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono font-semibold text-base-content">{fileName}</h2>
          <div className="flex gap-2">
            <button type="button" className="btn btn-sm btn-outline" onClick={async () => setCopied(await copyText(content))}>
              {copied ? <RiCheckLine className="size-4" aria-hidden="true" /> : <RiFileCopyLine className="size-4" aria-hidden="true" />}
              <span aria-live="polite">{copied ? t.copied : t.copy}</span>
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => downloadText(fileName, content)}>
              <RiDownloadLine className="size-4" aria-hidden="true" />
              {t.download}
            </button>
          </div>
        </div>
        <pre data-testid="file-content" className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-box bg-base-200 p-4 text-sm text-base-content">
          {content}
        </pre>
      </div>
    </div>
  );
}
