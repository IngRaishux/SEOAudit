import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { entry } from './fixtures';

// El módulo generado no existe en los tests: solo están publicadas la política y los términos en español
vi.mock('content-collections', () => ({
  allPageIndices: [entry('page', 'es', 'politica-de-privacidad'), entry('page', 'es', 'terminos')],
  allPostIndices: [],
  allToolIndices: [],
}));

const { COMPANY_SLUGS, LEGAL_SLUGS, legalPath, privacyPath } = await import('./legal');

const declaredTranslation = (lang: 'es' | 'en', slug: string) =>
  readFileSync(path.resolve(__dirname, `../../content/paginas/${lang}/${slug}.mdx`), 'utf8').match(/^translation: (\S+)$/m)?.[1];

describe('páginas legales y de empresa', () => {
  it.each(Object.entries(LEGAL_SLUGS))('%s: los slugs del par se declaran traducción', (_, { es, en }) => {
    expect(declaredTranslation('es', es)).toBe(en);
    expect(declaredTranslation('en', en)).toBe(es);
  });

  it('legalPath devuelve la ruta de una página publicada', () => {
    expect(legalPath('terms', 'es')).toBe('/terminos');
    expect(privacyPath('es')).toBe('/politica-de-privacidad');
  });

  it('legalPath devuelve undefined si la página no existe', () => {
    expect(legalPath('terms', 'en')).toBeUndefined();
    expect(legalPath('about', 'es')).toBeUndefined();
  });

  it('COMPANY_SLUGS reúne los slugs de los dos idiomas', () => {
    expect(COMPANY_SLUGS.size).toBe(8);
    expect(COMPANY_SLUGS.has('nosotros')).toBe(true);
    expect(COMPANY_SLUGS.has('auditoria-seo-gratis')).toBe(false);
  });
});
