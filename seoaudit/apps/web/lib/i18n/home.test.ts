import { describe, expect, it } from 'vitest';
import { translations } from './ui';

/** Rutas de todas las hojas del objeto, p. ej. "faq.items.0.q". */
function leafPaths(value: unknown, prefix = ''): string[] {
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      leafPaths(child, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [prefix];
}

function leafValues(value: unknown): unknown[] {
  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap(leafValues);
  }
  return [value];
}

describe('textos de la landing (home)', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(leafPaths(translations.en.home).sort()).toEqual(leafPaths(translations.es.home).sort());
  });

  it.each(['es', 'en'] as const)('ningún texto en %s está vacío', (lang) => {
    for (const value of leafValues(translations[lang].home)) {
      expect(typeof value).toBe('string');
      expect((value as string).trim()).not.toBe('');
    }
  });

  it.each(['es', 'en'] as const)('en %s hay 7 herramientas, 4 pasos y al menos 5 preguntas', (lang) => {
    const home = translations[lang].home;
    expect(Object.keys(home.tools.items)).toHaveLength(7);
    expect(home.howItWorks.steps).toHaveLength(4);
    expect(home.faq.items.length).toBeGreaterThanOrEqual(5);
  });
});

describe('textos del menú público (publicNav)', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(leafPaths(translations.en.publicNav).sort()).toEqual(leafPaths(translations.es.publicNav).sort());
  });

  it.each(['es', 'en'] as const)('ningún texto en %s está vacío', (lang) => {
    for (const value of leafValues(translations[lang].publicNav)) {
      expect(typeof value).toBe('string');
      expect((value as string).trim()).not.toBe('');
    }
  });
});

describe('textos de la página para agencias (agencies)', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(leafPaths(translations.en.agencies).sort()).toEqual(leafPaths(translations.es.agencies).sort());
  });

  it.each(['es', 'en'] as const)('en %s la descripción cabe en 160 caracteres y hay 5 preguntas', (lang) => {
    const { meta, faq } = translations[lang].agencies;
    expect(meta.description.length).toBeLessThan(160);
    expect(faq.items).toHaveLength(5);
  });

  it.each(['es', 'en'] as const)('en %s no promete lo que no existe', (lang) => {
    const forbidden =
      /marca propia|white.?label|partner|afiliad|affiliate|testimoni|14 d[ií]as|14.day|\bdemo\b|prueba gratuita|free trial|plan a (tu )?medida|custom plan/i;
    for (const value of leafValues(translations[lang].agencies)) {
      expect(value).not.toMatch(forbidden);
    }
  });
});

describe('formulario del hero', () => {
  it.each(['es', 'en'] as const)('en %s hay 3 reductores de fricción', (lang) => {
    expect(translations[lang].home.hero.benefits).toHaveLength(3);
  });
});
