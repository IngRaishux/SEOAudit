import { AGENCY_PATHS } from '@/lib/agencies/paths';
import { landingLanguageForPath, landingPath } from '@/lib/i18n/language';
import type { Language } from '@/lib/i18n/ui';

export interface LanguageSwitcherTarget {
  current: Language;
  /** La misma página en cada idioma. */
  paths: Record<Language, string>;
}

/**
 * Destinos del selector ES/EN: la landing, la página de agencias y las parejas de rutas traducidas
 * que llegan del servidor (el índice de herramientas y cada herramienta con traducción, ver
 * `toolLanguagePairs`). En cualquier otra ruta → null.
 */
export function languageSwitcherTarget(
  pathname: string,
  translatedPaths: readonly Record<Language, string>[] = []
): LanguageSwitcherTarget | null {
  const landing = landingLanguageForPath(pathname);
  if (landing) return { current: landing, paths: { es: landingPath('es'), en: landingPath('en') } };

  const path = pathname.replace(/\/$/, '');
  for (const paths of [AGENCY_PATHS, ...translatedPaths]) {
    if (path === paths.es) return { current: 'es', paths };
    if (path === paths.en) return { current: 'en', paths };
  }
  return null;
}
