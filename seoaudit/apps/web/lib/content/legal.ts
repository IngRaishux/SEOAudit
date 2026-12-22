import { contentPath, findContent, type ContentLanguage } from '.';

const PRIVACY_SLUGS: Record<ContentLanguage, string> = { es: 'politica-de-privacidad', en: 'privacy-policy' };

/** Ruta de la política de privacidad; undefined mientras sea un borrador en producción. */
export function privacyPath(lang: ContentLanguage): string | undefined {
  const entry = findContent('page', lang, PRIVACY_SLUGS[lang]);
  return entry && contentPath(entry);
}
