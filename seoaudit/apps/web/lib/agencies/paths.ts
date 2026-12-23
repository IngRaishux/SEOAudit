import type { Language } from '@/lib/i18n/ui';

export const AGENCY_PATHS: Record<Language, string> = { es: '/agencias', en: '/en/agencies' };

/** Página para agencias en el idioma indicado. */
export function agencyPath(lang: Language): string {
  return AGENCY_PATHS[lang];
}
