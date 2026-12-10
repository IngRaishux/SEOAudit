import Image from 'next/image';
import { RiSparklingLine } from '@remixicon/react';
import { SERPPreview } from '@/components/SERPPreview';
import { CtaButtons } from './CtaButtons';
import { EXAMPLE_URL, LANDING_EXAMPLES } from './examples';
import type { SectionProps } from './types';

export function Hero({ texts, lang, isAuthenticated }: SectionProps & { isAuthenticated: boolean }) {
  const example = LANDING_EXAMPLES[lang].serp;

  return (
    <section className="hero bg-gradient-to-b from-base-200 to-base-100">
      <div className="hero-content max-w-6xl w-full min-w-0 flex-col lg:flex-row gap-12 px-4 py-16 lg:py-24">
        <div className="flex-1 min-w-0 w-full text-center lg:text-left">
          {/* Envoltorio: la transición CSS de .badge sobre opacity chocaría con GSAP */}
          <div data-motion="hero">
            <span className="badge badge-primary gap-1 mb-4 py-3 h-auto whitespace-normal">
              <RiSparklingLine className="size-4" aria-hidden="true" />
              {texts.hero.badge}
            </span>
          </div>
          {/* Único h1 de la página */}
          <h1 data-motion="hero" className="text-4xl md:text-5xl font-bold leading-tight text-base-content">{texts.hero.title}</h1>
          <p data-motion="hero" className="py-6 text-lg text-base-content/70">{texts.hero.subtitle}</p>
          <div data-motion="hero">
            <CtaButtons texts={texts.hero} isAuthenticated={isAuthenticated} />
          </div>
        </div>

        <div className="group relative flex-1 w-full min-w-0">
          {/* Cangrejo delante del mockup, inclinado; al pasar el cursor se endereza un poco */}
          <Image
            src="/brand/seobab-logo.svg"
            width={192}
            height={192}
            unoptimized
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-6 z-10 hidden size-48 -rotate-12 transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none sm:block"
          />
          <div data-motion="hero" className="relative mockup-browser border border-base-300 bg-base-300 shadow-xl">
            <div className="mockup-browser-toolbar">
              {/* daisyUI v4 fija la barra en 24rem: más ancha que un móvil de 360 px */}
              <div className="input truncate !w-auto max-w-sm flex-1 mx-2">{EXAMPLE_URL}</div>
            </div>
            {/* Recortado: la vista previa completa está en los ejemplos de uso */}
            <div className="relative bg-base-100 max-h-96 overflow-hidden p-4" aria-hidden="true">
              <SERPPreview title={example.title} description={example.description} url={EXAMPLE_URL} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-base-100" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
