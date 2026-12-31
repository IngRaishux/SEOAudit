import { SERP_FONTS, SERP_LIMITS, SERP_PIXEL_LIMITS } from '@/lib/seo/serpLimits';

export type SerpField = 'title' | 'description';
export type SerpDevice = 'desktop' | 'mobile';
export type LengthStatus = 'empty' | 'short' | 'ok' | 'long';

/** Ancho en píxeles de un texto con una tipografía. En el navegador sale de un canvas; en los tests se inyecta. */
export type MeasureText = (text: string, font: string) => number;

export interface FieldMeasure {
  chars: number;
  px: number;
  status: Record<SerpDevice, LengthStatus>;
}

const MIN_CHARS: Record<SerpField, Record<SerpDevice, number>> = {
  title: { desktop: SERP_LIMITS.desktop.titleMin, mobile: SERP_LIMITS.mobile.titleMin },
  description: { desktop: SERP_LIMITS.desktop.descMin, mobile: SERP_LIMITS.mobile.descMin },
};

/**
 * Estado de un campo en un dispositivo: vacío (sin error), demasiado largo si su ancho pasa del
 * máximo de Google, corto si no llega al mínimo de caracteres recomendado y bien en otro caso.
 */
export function pixelStatus(field: SerpField, device: SerpDevice, chars: number, px: number): LengthStatus {
  if (chars === 0) return 'empty';
  if (px > SERP_PIXEL_LIMITS[device][field]) return 'long';
  if (chars < MIN_CHARS[field][device]) return 'short';
  return 'ok';
}

/** Caracteres, ancho aproximado y estado en escritorio y en móvil. */
export function measureStatus(field: SerpField, text: string, measure: MeasureText): FieldMeasure {
  // Caracteres visibles: un emoji o una letra con acento compuesta cuentan como uno
  const chars = [...text].length;
  const px = chars === 0 ? 0 : Math.round(measure(text, SERP_FONTS[field]));
  return {
    chars,
    px,
    status: { desktop: pixelStatus(field, 'desktop', chars, px), mobile: pixelStatus(field, 'mobile', chars, px) },
  };
}
