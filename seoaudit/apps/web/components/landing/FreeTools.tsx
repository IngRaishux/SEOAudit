import { FREE_LIMITS } from '@/lib/free/config';
import { FreeAnalyzerBlock } from './FreeAnalyzerBlock';
import type { SectionProps } from './types';

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key] ?? ''));

/**
 * Herramientas gratuitas para visitantes sin cuenta. El encabezado y la explicación del cupo se
 * renderizan en el servidor; cada herramienta es una tarjeta, para poder añadir más después.
 */
export function FreeTools({ texts, lang }: SectionProps) {
  const t = texts.freeTools;

  return (
    // tabIndex -1: el formulario del hero lleva aquí el foco al entregar la URL
    <section id="free-tools" tabIndex={-1} aria-labelledby="free-tools-title" className="px-4 py-20 scroll-mt-20 focus:outline-none">
      <div className="max-w-6xl mx-auto">
        <div data-motion="reveal" className="text-center max-w-2xl mx-auto mb-12">
          <h2 id="free-tools-title" tabIndex={-1} className="text-3xl md:text-4xl font-bold text-base-content focus:outline-none">
            {t.title}
          </h2>
          <p className="mt-3 text-lg text-base-content/70">{t.subtitle}</p>
          <p className="mt-2 text-sm text-base-content/60">
            {fill(t.limitsNote, { crawl: FREE_LIMITS.crawlPages, suggestions: FREE_LIMITS.suggestions })}
          </p>
        </div>

        <div data-motion="reveal">
          <FreeAnalyzerBlock lang={lang} source="section" acceptExternal />
        </div>
      </div>
    </section>
  );
}
