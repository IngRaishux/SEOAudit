import { describe, expect, it } from 'vitest';
import { pageIssues } from './issues';

const ok = {
  statusCode: 200,
  title: 'Hotel frente al mar en Acapulco con alberca y desayuno', // 55
  description: 'Habitaciones con vista a la bahía, alberca infinita y desayuno incluido a pasos de la playa. Reserva directo y obtén la mejor tarifa.', // ~135
  h1: ['Hotel Brisa Marina'],
};

describe('pageIssues', () => {
  it('una página correcta no tiene problemas', () => {
    expect(pageIssues(ok)).toEqual([]);
  });

  it('sin title, sin description y sin H1 (los vacíos cuentan como ausentes)', () => {
    expect(pageIssues({ ...ok, title: null, description: '  ', h1: [' '] })).toEqual(['missing-title', 'missing-description', 'missing-h1']);
  });

  it('longitudes fuera del rango de la vista previa SERP', () => {
    expect(pageIssues({ ...ok, title: 'Inicio' })).toEqual(['title-length']);
    expect(pageIssues({ ...ok, title: 'x'.repeat(71) })).toEqual(['title-length']);
    expect(pageIssues({ ...ok, description: 'Corta.' })).toEqual(['description-length']);
    expect(pageIssues({ ...ok, description: 'x'.repeat(171) })).toEqual(['description-length']);
  });

  it('varios H1 y estado distinto de 200', () => {
    expect(pageIssues({ ...ok, h1: ['Uno', 'Dos'] })).toEqual(['multiple-h1']);
    expect(pageIssues({ ...ok, statusCode: 404 })).toEqual(['status']);
  });

  it('caso de la spec: sin description y con dos H1', () => {
    expect(pageIssues({ ...ok, description: null, h1: ['A', 'B'] })).toEqual(['missing-description', 'multiple-h1']);
  });
});

describe('pageIssues: canonical', () => {
  const page = { ...ok, url: 'https://ejemplo.com/a/' };

  it('sin canonical', () => {
    expect(pageIssues({ ...page, canonical: null })).toEqual(['missing-canonical']);
  });

  it('canonical a otra URL del sitio', () => {
    expect(pageIssues({ ...page, canonical: 'https://ejemplo.com/b/' })).toEqual(['canonical-other-url']);
  });

  it('canonical a otro dominio', () => {
    expect(pageIssues({ ...page, canonical: 'https://otro.com/a/' })).toEqual(['canonical-other-host']);
  });

  it('canonical equivalente: mayúsculas en el host, barra final, fragmento o ruta relativa', () => {
    expect(pageIssues({ ...ok, url: 'https://ejemplo.com/a', canonical: 'https://EJEMPLO.com/a/' })).toEqual([]);
    expect(pageIssues({ ...page, canonical: 'https://ejemplo.com/a#top' })).toEqual([]);
    expect(pageIssues({ ...page, canonical: '/a/' })).toEqual([]);
  });

  it('sin URL conocida no se revisa la canonical (compatibilidad)', () => {
    expect(pageIssues(ok)).toEqual([]);
  });
});

describe('pageIssues: archivos de WordPress', () => {
  const wp = { wordpress: true };
  const tag = { ...ok, url: 'https://ejemplo.com/tag/seo/', canonical: 'https://ejemplo.com/tag/seo/', archiveKind: 'tag' as const, robots: null };

  it('archivo de etiqueta indexable y con canonical a sí mismo', () => {
    expect(pageIssues(tag, wp)).toEqual(['possible-archive-duplicate']);
  });

  it('archivo con noindex no se marca', () => {
    expect(pageIssues({ ...tag, robots: 'noindex, follow' }, wp)).toEqual([]);
  });

  it('archivo con canonical hacia otra URL no se marca como duplicado', () => {
    expect(pageIssues({ ...tag, canonical: 'https://ejemplo.com/blog/' }, wp)).toEqual(['canonical-other-url']);
  });

  it('paginación indexable', () => {
    const paged = { ...tag, url: 'https://ejemplo.com/blog/page/2/', canonical: 'https://ejemplo.com/blog/page/2/', archiveKind: 'pagination' as const };
    expect(pageIssues(paged, wp)).toEqual(['possible-archive-duplicate']);
  });

  it('en un sitio sin WordPress detectado no se marca', () => {
    expect(pageIssues(tag, { wordpress: false })).toEqual([]);
    expect(pageIssues(tag)).toEqual([]);
  });
});
