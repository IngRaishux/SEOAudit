import { describe, expect, it } from 'vitest';
import { entry, FIXTURE_ENTRIES } from './fixtures';
import { validateContentSet } from './validate';

describe('validateContentSet', () => {
  it('acepta el contenido de la fase con su par traducido', () => {
    expect(() => validateContentSet(FIXTURE_ENTRIES)).not.toThrow();
  });

  it('rechaza slugs duplicados nombrando ambos archivos', () => {
    const dup = { ...entry('post', 'es', 'a'), file: 'content/blog/es/a-copia.mdx' };
    expect(() => validateContentSet([entry('post', 'es', 'a'), dup])).toThrow(/a-copia\.mdx: slug duplicado, ya lo usa content\/blog\/es\/a\.mdx/);
  });

  it.each(['dashboard', 'login', 'blog', 'en', 'api', 'invite', 'sites'])('rechaza la página con slug reservado %s', (slug) => {
    expect(() => validateContentSet([entry('page', 'es', slug)])).toThrow(/reservado|robots\.txt bloquea/);
  });

  it.each([['es', 'herramientas'], ['en', 'tools']] as const)('rechaza en %s la página con el slug del índice de herramientas', (lang, slug) => {
    expect(() => validateContentSet([entry('page', lang, slug)])).toThrow(`el slug "${slug}" está reservado`);
  });

  it.each([['es', 'agencias'], ['en', 'agencies']] as const)('rechaza en %s la página con el slug de la página para agencias', (lang, slug) => {
    expect(() => validateContentSet([entry('page', lang, slug)])).toThrow(`el slug "${slug}" está reservado`);
  });

  it('rechaza rutas que robots.txt bloquearía por prefijo', () => {
    expect(() => validateContentSet([entry('page', 'es', 'sites-web-mexico')])).toThrow(/\/sites-web-mexico empieza por "\/sites"/);
    expect(() => validateContentSet([entry('page', 'es', 'settings-seo')])).toThrow(/"\/settings"/);
  });

  it('permite un artículo cuyo slug coincide con una ruta de la app, porque vive bajo /blog', () => {
    expect(() => validateContentSet([entry('post', 'es', 'dashboard')])).not.toThrow();
  });

  it('rechaza una traducción no recíproca nombrando los dos archivos', () => {
    const entries = [entry('page', 'es', 'a', { translation: 'b' }), entry('page', 'en', 'b')];
    expect(() => validateContentSet(entries)).toThrow(/paginas\/es\/a\.mdx: traducción no recíproca, content\/paginas\/en\/b\.mdx/);
  });

  it('rechaza una traducción inexistente, del mismo idioma o de otro tipo', () => {
    expect(() => validateContentSet([entry('page', 'es', 'a', { translation: 'zzz' })])).toThrow(/no existe "zzz"/);
    const sameLang = [entry('page', 'es', 'a', { translation: 'b' }), entry('page', 'es', 'b', { translation: 'a' })];
    expect(() => validateContentSet(sameLang)).toThrow(/mismo idioma/);
    const otherKind = [entry('page', 'es', 'a', { translation: 'b' }), entry('post', 'en', 'b', { translation: 'a' })];
    expect(() => validateContentSet(otherKind)).toThrow(/no existe "b" del mismo tipo/);
  });
});
