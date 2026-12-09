import { describe, expect, it } from 'vitest';
import { locateContent } from './location';

describe('locateContent', () => {
  it('deriva tipo, idioma y slug de la ruta del archivo', () => {
    expect(locateContent('page', 'es/auditoria-seo-gratis.mdx')).toEqual({
      kind: 'page',
      lang: 'es',
      slug: 'auditoria-seo-gratis',
      file: 'content/paginas/es/auditoria-seo-gratis.mdx',
    });
    expect(locateContent('post', 'en/how-much.mdx')).toMatchObject({ kind: 'post', lang: 'en', slug: 'how-much' });
  });

  it('acepta lang y slug del frontmatter si coinciden con la ubicación', () => {
    expect(locateContent('post', 'es/x.mdx', { lang: 'es', slug: 'x' }).slug).toBe('x');
  });

  it('falla si el frontmatter contradice el idioma o el slug', () => {
    expect(() => locateContent('post', 'es/x.mdx', { lang: 'en' })).toThrow(/content\/blog\/es\/x\.mdx: lang:/);
    expect(() => locateContent('post', 'es/x.mdx', { slug: 'y' })).toThrow(/slug:/);
  });

  it('falla con carpetas de idioma desconocidas, subcarpetas o nombres no válidos', () => {
    expect(() => locateContent('page', 'fr/x.mdx')).toThrow(/carpeta de idioma/);
    expect(() => locateContent('page', 'es/sub/x.mdx')).toThrow(/directamente/);
    expect(() => locateContent('page', 'es/Mi Página.mdx')).toThrow(/nombre de archivo/);
  });
});
