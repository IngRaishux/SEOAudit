import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from './schema';

const FILE = 'content/blog/es/ejemplo.mdx';
const valid = {
  title: 'Cuánto cuesta una auditoría SEO',
  description: 'Rangos de precio en México.',
  publishedAt: '2026-12-09',
};

describe('parseFrontmatter', () => {
  it('acepta un frontmatter válido y aplica valores por defecto', () => {
    expect(parseFrontmatter(FILE, valid)).toEqual({ ...valid, draft: false, noindex: false });
  });

  it('normaliza las fechas que YAML convierte en Date', () => {
    const parsed = parseFrontmatter(FILE, { ...valid, publishedAt: new Date('2026-12-09T00:00:00Z') });
    expect(parsed.publishedAt).toBe('2026-12-09');
  });

  it('sin descripción: el error nombra el archivo y el campo', () => {
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.description;
    expect(() => parseFrontmatter(FILE, rest)).toThrow(/content\/blog\/es\/ejemplo\.mdx: description:/);
  });

  it('con descripción vacía falla', () => {
    expect(() => parseFrontmatter(FILE, { ...valid, description: '  ' })).toThrow(/description: Falta la descripción/);
  });

  it.each(['09/12/2026', '2026-13-01', '2026-02-30', 'mañana'])('rechaza la fecha %s', (publishedAt) => {
    expect(() => parseFrontmatter(FILE, { ...valid, publishedAt })).toThrow(/publishedAt: Fecha no válida/);
  });

  it('rechaza campos desconocidos para detectar erratas', () => {
    expect(() => parseFrontmatter(FILE, { ...valid, titel: 'x' })).toThrow(FILE);
  });

  it('valida canonical, traducción y slug', () => {
    expect(() => parseFrontmatter(FILE, { ...valid, canonical: 'seobab.com/x' })).toThrow(/canonical/);
    expect(() => parseFrontmatter(FILE, { ...valid, translation: 'Free SEO' })).toThrow(/translation/);
    expect(parseFrontmatter(FILE, { ...valid, canonical: 'https://seobab.com/x', translation: 'free-seo-audit' })).toMatchObject({
      canonical: 'https://seobab.com/x',
      translation: 'free-seo-audit',
    });
  });
});
