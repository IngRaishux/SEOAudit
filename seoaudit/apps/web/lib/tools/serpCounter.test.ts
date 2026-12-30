import { describe, expect, it } from 'vitest';
import { SERP_PIXEL_LIMITS } from '@/lib/seo/serpLimits';
import { measureStatus, pixelStatus } from './serpCounter';

/** Medida falsa: 10 px por carácter con la fuente del title y 7 con la de la description. */
const fakeMeasure = (text: string, font: string) => [...text].length * (font.startsWith('20px') ? 10 : 7);

describe('measureStatus', () => {
  it('con el campo vacío da 0 caracteres, 0 píxeles y ningún error', () => {
    expect(measureStatus('title', '', fakeMeasure)).toEqual({ chars: 0, px: 0, status: { desktop: 'empty', mobile: 'empty' } });
  });

  it('marca un title demasiado ancho como largo en escritorio y en móvil', () => {
    const result = measureStatus('title', 'a'.repeat(59), fakeMeasure);
    expect(result.px).toBe(590);
    expect(result.status).toEqual({ desktop: 'long', mobile: 'long' });
  });

  it('un title corto queda por debajo del rango', () => {
    expect(measureStatus('title', 'Inicio', fakeMeasure).status.desktop).toBe('short');
  });

  it('una description puede caber en escritorio y no en móvil', () => {
    const result = measureStatus('description', 'a'.repeat(110), fakeMeasure);
    expect(result.px).toBe(770);
    expect(result.status).toEqual({ desktop: 'short', mobile: 'long' });
    expect(measureStatus('description', 'a'.repeat(125), (t) => t.length * 5).status).toEqual({ desktop: 'ok', mobile: 'ok' });
  });

  it('usa la tipografía de Google de cada campo', () => {
    const fonts: string[] = [];
    measureStatus('title', 'x', (_, font) => (fonts.push(font), 1));
    measureStatus('description', 'x', (_, font) => (fonts.push(font), 1));
    expect(fonts).toEqual(['20px Arial', '14px Arial']);
  });

  it('cuenta un emoji como un carácter', () => {
    expect(measureStatus('title', '🦀', fakeMeasure).chars).toBe(1);
  });
});

describe('pixelStatus', () => {
  it('el límite exacto todavía cabe', () => {
    expect(pixelStatus('title', 'desktop', 50, SERP_PIXEL_LIMITS.desktop.title)).toBe('ok');
    expect(pixelStatus('title', 'desktop', 50, SERP_PIXEL_LIMITS.desktop.title + 1)).toBe('long');
  });
});
