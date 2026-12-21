import { RiCheckboxCircleLine, RiSparklingLine } from '@remixicon/react';
import { HERO_ANCHOR, HERO_INPUT_ID } from '@/lib/landing/analyzeHandoff';
import { HeroCrab } from './HeroCrab';
import { LandingActions } from './LandingActions';
import type { SectionProps } from './types';

interface HeroProps extends SectionProps {
  isAuthenticated: boolean;
  analyzerEnabled: boolean;
}

export function Hero({ texts, isAuthenticated, analyzerEnabled }: HeroProps) {
  const showForm = !isAuthenticated && analyzerEnabled;

  return (
    <section id={HERO_ANCHOR} className="hero relative overflow-hidden bg-gradient-to-b from-base-200 to-base-100 scroll-mt-20">
      {/* Decorativo y por detrás del contenido: pasea por el hero sin tapar el texto ni el formulario */}
      <HeroCrab />
      <div className="hero-content relative z-10 w-full min-w-0 px-4 py-16 lg:py-24">
        <div className="w-full max-w-3xl min-w-0 text-center">
          {/* Envoltorio: la transición CSS de .badge sobre opacity chocaría con GSAP */}
          <div data-motion="hero">
            <span className="badge badge-primary gap-1 mb-4 py-3 h-auto whitespace-normal">
              <RiSparklingLine className="size-4" aria-hidden="true" />
              {texts.hero.badge}
            </span>
          </div>
          {/* Único h1 de la página */}
          <h1 data-motion="hero" className="text-4xl md:text-5xl font-bold leading-tight text-base-content">
            {texts.hero.title}
          </h1>
          <p data-motion="hero" className="py-6 text-lg text-base-content/70">
            {texts.hero.subtitle}
          </p>
          <div data-motion="hero">
            <LandingActions
              texts={texts}
              isAuthenticated={isAuthenticated}
              analyzerEnabled={analyzerEnabled}
              id={HERO_INPUT_ID}
              source="hero"
            />
          </div>
          {showForm && (
            <div data-motion="hero" className="mt-5 flex flex-col items-center gap-3">
              <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-base-content/70">
                {texts.hero.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-1.5">
                    <RiCheckboxCircleLine className="size-4 text-success" aria-hidden="true" />
                    {benefit}
                  </li>
                ))}
              </ul>
              <a href="#how-it-works" className="link link-hover text-sm text-base-content/80">
                {texts.hero.secondaryLink}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
