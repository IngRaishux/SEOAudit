import { CtaButtons } from './CtaButtons';
import { HeroAnalyzeForm } from './HeroAnalyzeForm';
import type { HomeTexts } from './types';

interface LandingActionsProps {
  texts: HomeTexts;
  isAuthenticated: boolean;
  /** Herramientas gratuitas activas y con clave de Turnstile. */
  analyzerEnabled: boolean;
  id: string;
  source: 'hero' | 'final';
  onPrimary?: boolean;
}

/**
 * Acción principal del hero y de la llamada final, decidida en el servidor: con sesión, los accesos
 * de la aplicación; sin sesión, el formulario de URL o, sin analizador, "Empezar gratis".
 */
export function LandingActions({ texts, isAuthenticated, analyzerEnabled, id, source, onPrimary }: LandingActionsProps) {
  if (isAuthenticated || !analyzerEnabled) {
    return <CtaButtons texts={texts.hero} isAuthenticated={isAuthenticated} onPrimary={onPrimary} />;
  }
  const { inputLabel, inputPlaceholder, submit } = texts.hero;
  const { required, format } = texts.freeTools.errors;
  return (
    <HeroAnalyzeForm
      id={id}
      source={source}
      onPrimary={onPrimary}
      texts={{ inputLabel, inputPlaceholder, submit, publicOnly: texts.freeTools.publicOnly, errors: { required, format } }}
    />
  );
}
