import { describe, expect, it } from 'vitest';
import { readAnalyzeParam, stripAnalyzeParam } from './analyzeHandoff';

describe('readAnalyzeParam', () => {
  it('sin parámetro devuelve null', () => {
    expect(readAnalyzeParam('')).toBeNull();
    expect(readAnalyzeParam('?utm_source=x')).toBeNull();
    expect(readAnalyzeParam('?analizar=')).toBeNull();
  });

  it('devuelve la URL decodificada', () => {
    expect(readAnalyzeParam('?analizar=https%3A%2F%2Fejemplo.com%2Fa%3Fb%3D1')).toBe('https://ejemplo.com/a?b=1');
    expect(readAnalyzeParam('?utm_source=x&analizar=tunegocio.com.mx')).toBe('tunegocio.com.mx');
  });
});

describe('stripAnalyzeParam', () => {
  it('sin parámetro deja la URL igual', () => {
    expect(stripAnalyzeParam('https://seobab.com/#free-tools')).toBe('https://seobab.com/#free-tools');
    expect(stripAnalyzeParam('/en')).toBe('/en');
  });

  it('quita el parámetro y conserva el hash', () => {
    expect(stripAnalyzeParam('https://seobab.com/?analizar=https%3A%2F%2Fejemplo.com#free-tools')).toBe(
      'https://seobab.com/#free-tools',
    );
  });

  it('conserva los demás parámetros y el hash', () => {
    expect(stripAnalyzeParam('/en?utm_source=x&analizar=ejemplo.com&ref=y#free-tools')).toBe(
      '/en?utm_source=x&ref=y#free-tools',
    );
  });
});
