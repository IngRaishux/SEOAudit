import { describe, expect, it } from 'vitest';
import { archiveKind } from './wordpress';

describe('archiveKind', () => {
  it.each([
    ['https://ejemplo.com/category/noticias/', 'category'],
    ['https://ejemplo.com/blog/category/noticias/', 'category'],
    ['https://ejemplo.com/tag/seo/', 'tag'],
    ['https://ejemplo.com/author/ana/', 'author'],
    ['https://ejemplo.com/2024/', 'date'],
    ['https://ejemplo.com/2024/05/', 'date'],
    ['https://ejemplo.com/2024/05/17/', 'date'],
    ['https://ejemplo.com/blog/page/2/', 'pagination'],
    ['https://ejemplo.com/category/noticias/page/3', 'pagination'],
    ['https://ejemplo.com/?paged=2', 'pagination'],
  ])('%s → %s', (url, kind) => {
    expect(archiveKind(url)).toBe(kind);
  });

  it.each([
    'https://ejemplo.com/',
    'https://ejemplo.com/servicios/',
    'https://ejemplo.com/2024/05/mi-articulo/',
    'https://ejemplo.com/category/',
    'https://ejemplo.com/page/sobre-nosotros/',
    'https://ejemplo.com/blog/tag-manager-guia/',
    'no es una url',
  ])('%s no es un archivo', (url) => {
    expect(archiveKind(url)).toBeNull();
  });
});
