'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { RiLockLine } from '@remixicon/react';
import { trackEvent, type UpsellPlacement } from '@/lib/analytics/gtag';
import { rememberPendingSite } from '@/lib/free/pendingSite';
import type { FreeGeoPreview } from '@/lib/free/types';
import { landingPath } from '@/lib/i18n/language';
import type { Language } from '@/lib/i18n/ui';
import { fill } from './fill';
import type { HomeTexts } from './types';

type UpsellTexts = HomeTexts['freeTools']['upsell'];

/** Enlace al registro que recuerda el sitio analizado. Con `placement`, mide el clic de mejora. */
export function RegisterLink({
  siteUrl,
  placement,
  className,
  label,
  children,
}: {
  siteUrl: string;
  placement?: UpsellPlacement;
  className: string;
  /** Texto accesible, si el visible es más corto. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href="/register"
      className={className}
      aria-label={label}
      title={label}
      onClick={() => {
        rememberPendingSite(siteUrl);
        if (placement) trackEvent('upsell_click', { placement, action: 'register' });
      }}
    >
      {children}
    </Link>
  );
}

function PlansLink({ texts, lang, placement, className }: { texts: UpsellTexts; lang: Language; placement: UpsellPlacement; className: string }) {
  return (
    // Con la ruta de la landing: el analizador también vive en páginas de contenido, sin #plans
    <Link
      href={`${landingPath(lang)}#plans`}
      className={className}
      onClick={() => trackEvent('upsell_click', { placement, action: 'plans' })}
    >
      {texts.plans}
    </Link>
  );
}

/** Aviso de páginas del sitemap que el cupo gratuito dejó sin analizar. */
export function LimitNotice({
  texts,
  lang,
  siteUrl,
  analyzed,
  total,
}: {
  texts: UpsellTexts;
  lang: Language;
  siteUrl: string;
  analyzed: number;
  total: number;
}) {
  return (
    <section className="alert bg-primary/10 border-primary/30 grid-cols-1 lg:grid-cols-[1fr_auto] text-left">
      <div>
        <p className="font-semibold text-base-content">{fill(texts.limitTitle, { analyzed, total })}</p>
        <p className="text-sm text-base-content/70">{fill(texts.limitDesc, { left: total - analyzed, price: texts.price })}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <PlansLink texts={texts} lang={lang} placement="limit" className="btn btn-primary btn-sm" />
        <RegisterLink siteUrl={siteUrl} placement="limit" className="btn btn-outline btn-sm">
          {texts.register}
        </RegisterLink>
      </div>
    </section>
  );
}

/** Extracto desenfocado del llms.txt y del JSON-LD; el servidor ya lo envía recortado. */
export function GeoPreview({ texts, lang, preview }: { texts: UpsellTexts; lang: Language; preview: FreeGeoPreview }) {
  return (
    <section className="rounded-box border border-base-300 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h5 className="font-semibold text-base-content flex items-center gap-2">
            <RiLockLine className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {texts.geoTitle}
          </h5>
          <p className="mt-1 text-sm text-base-content/70">{fill(texts.geoDesc, { price: texts.price })}</p>
        </div>
        <PlansLink texts={texts} lang={lang} placement="geo" className="btn btn-primary btn-sm shrink-0" />
      </div>
      <div aria-hidden="true" className="grid grid-cols-1 md:grid-cols-2 gap-4 blur-sm select-none pointer-events-none">
        {[preview.llmsTxt, preview.jsonLd].map((text, index) => (
          <pre key={index} className="min-w-0 max-h-56 overflow-hidden rounded-box bg-base-200 p-3 text-xs text-base-content">
            {text}
          </pre>
        ))}
      </div>
    </section>
  );
}
