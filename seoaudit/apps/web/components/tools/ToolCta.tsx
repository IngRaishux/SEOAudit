import Link from 'next/link';
import { RiArrowRightLine } from '@remixicon/react';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { HERO_ANCHOR } from '@/lib/landing/analyzeHandoff';

/** Llamada final de cada herramienta: al analizador de la landing o, con sesión, al panel. */
export function ToolCta({ lang, isAuthenticated }: { lang: Language; isAuthenticated: boolean }) {
  const t = getServerTranslations(lang).tools.cta;
  const href = isAuthenticated ? '/dashboard' : `${landingPath(lang)}#${HERO_ANCHOR}`;

  return (
    <section aria-labelledby="tool-cta-title" className="mt-16 card bg-primary text-primary-content shadow-xl">
      <div className="card-body items-center text-center gap-4 py-10">
        <h2 id="tool-cta-title" className="text-2xl md:text-3xl font-bold">
          {t.title}
        </h2>
        <Link href={href} className="btn btn-neutral btn-lg">
          {isAuthenticated ? t.user : t.guest}
          <RiArrowRightLine className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
