import { contentPath, findContent, type ContentLanguage } from '.';

export type LegalPageKind = 'privacy' | 'terms' | 'contact' | 'about';

/** Páginas legales y de empresa: MDX en `content/paginas/`, cada par declarado como traducción. */
export const LEGAL_SLUGS: Record<LegalPageKind, Record<ContentLanguage, string>> = {
  privacy: { es: 'politica-de-privacidad', en: 'privacy-policy' },
  terms: { es: 'terminos', en: 'terms' },
  contact: { es: 'contacto', en: 'contact' },
  about: { es: 'nosotros', en: 'about' },
};

/** Slugs de esas páginas: el pie las lista en "Empresa" y no las repite en "Recursos". */
export const COMPANY_SLUGS: ReadonlySet<string> = new Set(Object.values(LEGAL_SLUGS).flatMap(({ es, en }) => [es, en]));

/** Ruta de la página; undefined si no existe o mientras sea un borrador en producción. */
export function legalPath(kind: LegalPageKind, lang: ContentLanguage): string | undefined {
  const entry = findContent('page', lang, LEGAL_SLUGS[kind][lang]);
  return entry && contentPath(entry);
}

export const privacyPath = (lang: ContentLanguage) => legalPath('privacy', lang);
