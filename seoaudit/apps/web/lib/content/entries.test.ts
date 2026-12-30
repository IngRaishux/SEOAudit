import { describe, expect, it } from 'vitest';
import {
  canonicalFor,
  contentPath,
  findBody,
  findContent,
  isPublished,
  publishedContent,
  toolsIndexPath,
  translationOf,
} from './entries';
import { entry, FIXTURE_ENTRIES } from './fixtures';

const BASE = new URL('https://seobab.com');

describe('contentPath', () => {
  it('cubre los cuatro casos de tipo e idioma', () => {
    expect(contentPath(entry('page', 'es', 'auditoria-seo-gratis'))).toBe('/auditoria-seo-gratis');
    expect(contentPath(entry('page', 'en', 'free-seo-audit'))).toBe('/en/free-seo-audit');
    expect(contentPath(entry('post', 'es', 'x'))).toBe('/blog/x');
    expect(contentPath(entry('post', 'en', 'y'))).toBe('/en/blog/y');
  });

  it('pone las herramientas bajo el índice de herramientas del idioma', () => {
    expect(contentPath(entry('tool', 'es', 'simulador-serp', { tool: 'serp-simulator' }))).toBe('/herramientas/simulador-serp');
    expect(contentPath(entry('tool', 'en', 'serp-simulator', { tool: 'serp-simulator' }))).toBe('/en/tools/serp-simulator');
    expect(toolsIndexPath('es')).toBe('/herramientas');
    expect(toolsIndexPath('en')).toBe('/en/tools');
  });
});

describe('canonicalFor', () => {
  it('calcula la URL absoluta a partir de la ruta', () => {
    expect(canonicalFor(entry('page', 'es', 'auditoria-seo-wordpress'), BASE)).toBe('https://seobab.com/auditoria-seo-wordpress');
  });

  it('usa la canonical explícita, absoluta o relativa', () => {
    expect(canonicalFor(entry('post', 'es', 'x', { canonical: 'https://otro.com/a' }), BASE)).toBe('https://otro.com/a');
    expect(canonicalFor(entry('post', 'es', 'x', { canonical: '/blog/original' }), BASE)).toBe('https://seobab.com/blog/original');
  });
});

describe('borradores', () => {
  it('se excluyen en producción y se incluyen en preview, desarrollo o fuera de Vercel', () => {
    const draft = { draft: true };
    expect(isPublished(draft, 'production')).toBe(false);
    expect(isPublished(draft, 'preview')).toBe(true);
    expect(isPublished(draft, 'development')).toBe(true);
    expect(isPublished(draft, undefined)).toBe(true);
    expect(isPublished({ draft: false }, 'production')).toBe(true);
  });

  it('publishedContent y findContent respetan el entorno', () => {
    const prod = publishedContent(FIXTURE_ENTRIES, { kind: 'post', lang: 'es', env: 'production' });
    expect(prod.map((e) => e.slug)).toEqual(['cuanto-cuesta-auditoria-seo-mexico']);
    const preview = publishedContent(FIXTURE_ENTRIES, { kind: 'post', lang: 'es', env: 'preview' });
    expect(preview.map((e) => e.slug)).toEqual(['borrador', 'cuanto-cuesta-auditoria-seo-mexico']);
    expect(findContent(FIXTURE_ENTRIES, 'post', 'es', 'borrador', 'production')).toBeUndefined();
    expect(findContent(FIXTURE_ENTRIES, 'post', 'es', 'borrador', 'preview')?.slug).toBe('borrador');
  });
});

describe('publishedContent', () => {
  it('filtra por tipo e idioma y ordena del más reciente al más antiguo', () => {
    const pages = publishedContent(FIXTURE_ENTRIES, { kind: 'page', lang: 'es', env: 'production' });
    expect(pages.map((e) => e.slug)).toEqual(['auditoria-seo-gratis', 'auditoria-seo-wordpress']);
    expect(publishedContent(FIXTURE_ENTRIES, { lang: 'en', env: 'production' })).toHaveLength(2);
  });
});

describe('findContent y findBody', () => {
  it('distinguen tipo e idioma', () => {
    expect(findContent(FIXTURE_ENTRIES, 'page', 'en', 'auditoria-seo-gratis', 'production')).toBeUndefined();
    expect(findContent(FIXTURE_ENTRIES, 'post', 'es', 'auditoria-seo-gratis', 'production')).toBeUndefined();
    const bodies = [{ kind: 'page' as const, lang: 'es' as const, slug: 'a', code: 'x' }];
    expect(findBody(bodies, 'page', 'es', 'a')?.code).toBe('x');
    expect(findBody(bodies, 'post', 'es', 'a')).toBeUndefined();
  });
});

describe('translationOf', () => {
  it('devuelve la traducción publicada en el otro idioma', () => {
    const es = findContent(FIXTURE_ENTRIES, 'page', 'es', 'auditoria-seo-gratis', 'production')!;
    expect(translationOf(FIXTURE_ENTRIES, es, 'production')?.slug).toBe('free-seo-audit');
  });

  it('ignora una traducción en borrador en producción', () => {
    const entries = [
      entry('post', 'es', 'a', { translation: 'b' }),
      entry('post', 'en', 'b', { translation: 'a', draft: true }),
    ];
    expect(translationOf(entries, entries[0], 'production')).toBeUndefined();
    expect(translationOf(entries, entries[0], 'preview')?.slug).toBe('b');
  });

  it('sin traducción declarada devuelve undefined', () => {
    expect(translationOf(FIXTURE_ENTRIES, entry('page', 'es', 'auditoria-seo-wordpress'), 'production')).toBeUndefined();
  });
});
