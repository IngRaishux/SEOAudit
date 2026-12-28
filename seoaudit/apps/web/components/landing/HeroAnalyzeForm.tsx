'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { RiArrowRightLine, RiGlobalLine, RiLock2Line } from '@remixicon/react';
import { parseSiteInput } from '@/lib/free/input';
import {
  ANALYZE_EVENT,
  ANALYZE_PARAM,
  ANALYZER_READY_FLAG,
  HERO_ANCHOR,
  type AnalyzeDetail,
  type AnalyzeSource,
} from '@/lib/landing/analyzeHandoff';
import { focusHeroInput, prefersReducedMotion } from './heroAnchor';

export interface HeroAnalyzeTexts {
  inputLabel: string;
  inputPlaceholder: string;
  submit: string;
  publicOnly: string;
  errors: { required: string; format: string };
}

interface HeroAnalyzeFormProps {
  /** Id del campo: `hero-site-url` en el hero y `final-site-url` en la llamada final. */
  id: string;
  source: AnalyzeSource;
  texts: HeroAnalyzeTexts;
  /** Sobre el fondo primario de la llamada final: botón neutro y campo claro. */
  onPrimary?: boolean;
}

/** Lleva la vista a `#free-tools` y el foco a su encabezado, para que el lector de pantalla lo anuncie. */
function goToFreeTools() {
  const section = document.getElementById('free-tools');
  if (!section) return;
  section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  const heading = document.getElementById('free-tools-title');
  heading?.focus({ preventScroll: true });
  if (document.activeElement !== heading) section.focus({ preventScroll: true });
}

/**
 * Campo de URL del hero y de la llamada final. No analiza nada: valida la URL y se la pasa al
 * analizador de `#free-tools` (un único estado, cupo y Turnstile por página). Sin JS, el formulario
 * GET navega a `?analizar=<url>#free-tools` y el analizador la recoge al hidratar.
 */
export function HeroAnalyzeForm({ id, source, texts, onPrimary = false }: HeroAnalyzeFormProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const errorId = `${id}-error`;

  // Llegada desde el menú de otra página (`/#hero-analyzer`): el campo del hero recibe el foco
  useEffect(() => {
    if (source === 'hero' && window.location.hash === `#${HERO_ANCHOR}`) focusHeroInput();
  }, [source]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseSiteInput(value);
    if (!parsed.ok) {
      setError(texts.errors[parsed.error]);
      document.getElementById(id)?.focus();
      return;
    }
    setError(null);

    const ready = Boolean((window as unknown as Record<string, unknown>)[ANALYZER_READY_FLAG]);
    if (!ready) {
      // El analizador aún no escucha: se usa el mismo camino que sin JavaScript
      const url = new URL(window.location.href);
      url.searchParams.set(ANALYZE_PARAM, parsed.url);
      url.hash = 'free-tools';
      window.location.assign(url.href);
      return;
    }
    goToFreeTools();
    const detail: AnalyzeDetail = { url: parsed.url, source };
    window.dispatchEvent(new CustomEvent(ANALYZE_EVENT, { detail }));
  };

  return (
    <form method="get" action="#free-tools" noValidate onSubmit={onSubmit} className="w-full max-w-xl mx-auto">
      <label htmlFor={id} className="sr-only">
        {texts.inputLabel}
      </label>
      <div className="join join-vertical sm:join-horizontal w-full">
        <div
          className={`input input-bordered input-lg join-item flex items-center gap-2 w-full min-w-0 bg-base-100 text-base-content focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 ${
            error && !onPrimary ? 'input-error' : ''
          }`}
        >
          <RiGlobalLine className="size-5 shrink-0 text-base-content/50" aria-hidden="true" />
          <input
            id={id}
            name={ANALYZE_PARAM}
            type="url"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            placeholder={texts.inputPlaceholder}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="grow min-w-0 bg-transparent outline-none placeholder:text-base-content/40"
          />
        </div>
        <button
          type="submit"
          className={`btn btn-lg join-item min-h-12 ${onPrimary ? 'btn-neutral landing-cta-neutral' : 'btn-primary landing-cta-primary'}`}
        >
          {texts.submit}
          <RiArrowRightLine className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p
        className={`mt-2 flex items-start justify-center gap-1.5 text-sm ${onPrimary ? 'text-primary-content' : 'text-base-content/70'}`}
      >
        <RiLock2Line className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {texts.publicOnly}
      </p>
      {error && (
        <p
          id={errorId}
          role="alert"
          className={`mt-2 text-sm text-left ${onPrimary ? 'text-primary-content font-medium' : 'text-error'}`}
        >
          {error}
        </p>
      )}
    </form>
  );
}
