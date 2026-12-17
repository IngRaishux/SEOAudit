import { describe, expect, it } from 'vitest';
import { toPageMetrics, type PageMetricsSource } from './metrics';

const page = (over: Partial<PageMetricsSource> = {}): PageMetricsSource => ({
  statusCode: 200,
  hasSignals: true,
  links: [],
  images: [],
  jsonLd: [],
  ...over,
});

describe('toPageMetrics', () => {
  it('cuenta enlaces internos y externos sin teléfono ni correo', () => {
    const links = [
      { url: 'https://ex.com/a', isExternal: false },
      { url: 'https://ex.com/b', isExternal: false },
      { url: 'http://ex.com/c', isExternal: false },
      { url: 'https://otro.com/', isExternal: true },
      { url: 'https://red.com/', isExternal: true },
      { url: 'tel:+525555555555', isExternal: false },
      { url: 'mailto:hola@ex.com', isExternal: false },
    ];
    expect(toPageMetrics(page({ links }))).toMatchObject({ internalLinks: 3, externalLinks: 2 });
  });

  it('una página leída sin enlaces ni imágenes da cero', () => {
    expect(toPageMetrics(page())).toEqual({
      status: 'ok',
      internalLinks: 0,
      externalLinks: 0,
      images: 0,
      imagesWithoutAlt: 0,
      schemaTypes: [],
    });
  });

  it('imágenes sin texto alt: ausente, vacío o solo espacios', () => {
    const images = [{ alt: 'Alberca' }, { alt: 'Lobby' }, {}, { alt: '' }, { alt: '  ' }];
    expect(toPageMetrics(page({ images }))).toMatchObject({ images: 5, imagesWithoutAlt: 3 });
  });

  it('tipos de schema sin repetir, con @graph y sin los anidados', () => {
    const jsonLd = [
      { parsed: { '@type': 'Hotel', address: { '@type': 'PostalAddress' } } },
      { parsed: { '@graph': [{ '@type': 'WebSite' }, { '@type': ['Hotel', 'LocalBusiness'] }] } },
    ];
    expect(toPageMetrics(page({ jsonLd }))).toMatchObject({ schemaTypes: ['Hotel', 'WebSite', 'LocalBusiness'] });
  });

  it('JSON-LD inválido no aporta tipos', () => {
    expect(toPageMetrics(page({ jsonLd: [{ parsed: null }, {}] }))).toMatchObject({ schemaTypes: [] });
  });

  it('rastreada antes de capturar las señales: volver a rastrear, no cero', () => {
    expect(toPageMetrics(page({ hasSignals: false }))).toEqual({ status: 'recrawl' });
  });

  it('página que no se pudo leer: sin dato', () => {
    expect(toPageMetrics(page({ statusCode: 0 }))).toEqual({ status: 'unavailable' });
    expect(toPageMetrics(page({ statusCode: undefined }))).toEqual({ status: 'unavailable' });
  });
});
