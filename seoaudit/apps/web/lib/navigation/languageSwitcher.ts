import { AGENCY_PATHS } from '@/lib/agencies/paths';
import { landingLanguageForPath, landingPath } from '@/lib/i18n/language';
import type { Language } from '@/lib/i18n/ui';

export interface LanguageSwitcherTarget {
  current: Language;
  /** La misma página en cada idioma. */
  paths: Record<Language, string>;
}

/** Destinos del selector ES/EN en la landing y en la página de agencias; en cualquier otra ruta → null. */
export function languageSwitcherTarget(pathname: string): LanguageSwitcherTarget | null {
  const landing = landingLanguageForPath(pathname);
  if (landing) return { current: landing, paths: { es: landingPath('es'), en: landingPath('en') } };

  const path = pathname.replace(/\/$/, '');
  if (path === AGENCY_PATHS.es) return { current: 'es', paths: AGENCY_PATHS };
  if (path === AGENCY_PATHS.en) return { current: 'en', paths: AGENCY_PATHS };
  return null;
}
