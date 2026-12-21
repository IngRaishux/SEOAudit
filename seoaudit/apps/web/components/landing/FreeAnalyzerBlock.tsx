import { RiSearchEyeLine } from '@remixicon/react';
import { freeToolsEnabled, turnstileSiteKey } from '@/lib/free/config';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import type { AnalyzeSource } from '@/lib/landing/analyzeHandoff';
import { FreeAnalyzer } from './FreeAnalyzer';

/**
 * Tarjeta del análisis gratuito, renderizada en el servidor: la usan la sección `#free-tools` de
 * la landing y las páginas de contenido (`<Analizador />` en MDX). Comparte cupo, Turnstile y
 * textos en cualquier página; si las herramientas están apagadas invita a crear una cuenta.
 * `acceptExternal` solo en la landing: ahí el hero y la llamada final le pasan la URL.
 */
export function FreeAnalyzerBlock({
  lang,
  id,
  source = 'content',
  acceptExternal = false,
}: {
  lang: Language;
  id?: string;
  source?: AnalyzeSource;
  acceptExternal?: boolean;
}) {
  const t = getServerTranslations(lang).home.freeTools;
  const siteKey = turnstileSiteKey();
  const enabled = freeToolsEnabled() && siteKey !== null;

  return (
    <article id={id} className="card bg-base-100 border border-base-300 shadow-sm scroll-mt-20">
      <div className="card-body gap-6 p-4 sm:p-8 min-w-0">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-box bg-primary text-primary-content">
            <RiSearchEyeLine className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="card-title text-base-content flex-wrap">
              {t.analyzer.name}
              <span className="badge badge-accent">{t.analyzer.badge}</span>
            </h3>
            <p className="text-base-content/70 mt-1">{t.analyzer.desc}</p>
          </div>
        </div>

        {enabled && siteKey ? (
          <FreeAnalyzer texts={t} lang={lang} siteKey={siteKey} source={source} acceptExternal={acceptExternal} />
        ) : (
          <div role="status" className="alert bg-base-200 border-base-300">
            <span>{t.unavailable}</span>
          </div>
        )}
      </div>
    </article>
  );
}
