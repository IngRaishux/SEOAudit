/** Rangos de longitud (caracteres) de title y description en los resultados de Google. */
export const SERP_LIMITS = {
  desktop: { titleMin: 30, titleIdeal: 60, titleMax: 70, descMin: 120, descIdeal: 155, descMax: 170 },
  mobile: { titleMin: 30, titleIdeal: 55, titleMax: 60, descMin: 100, descIdeal: 120, descMax: 130 },
} as const;

/**
 * Ancho máximo aproximado (píxeles) antes de que Google corte el texto: title en 20px Arial y
 * description en 14px Arial. El title tiene el mismo ancho en escritorio y en móvil.
 */
export const SERP_PIXEL_LIMITS = {
  desktop: { title: 580, description: 920 },
  mobile: { title: 580, description: 680 },
} as const;

/** Tipografía con la que se mide cada campo en el navegador (`CanvasRenderingContext2D.font`). */
export const SERP_FONTS = { title: '20px Arial', description: '14px Arial' } as const;
