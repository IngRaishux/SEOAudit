/**
 * Entrega de una URL del hero o de la llamada final al analizador gratuito de `#free-tools`.
 * Con JS se usa un evento del DOM; antes de hidratar, el formulario navega con `?analizar=`.
 */
export const ANALYZE_EVENT = 'seobab:analyze';
export const ANALYZE_PARAM = 'analizar';
/** Flag global que pone el analizador al montar: si falta, el evento se perdería. */
export const ANALYZER_READY_FLAG = '__seobabAnalyzerReady';

export type AnalyzeSource = 'hero' | 'final' | 'section' | 'content';

export interface AnalyzeDetail {
  url: string;
  source: AnalyzeSource;
}

/** Valor de `?analizar=` de una query (`location.search`), o null si no está o está vacío. */
export function readAnalyzeParam(search: string): string | null {
  const value = new URLSearchParams(search).get(ANALYZE_PARAM);
  return value && value.trim() ? value : null;
}

/** Quita `analizar` de una URL (absoluta o relativa) y conserva el resto de la query y el hash. */
export function stripAnalyzeParam(href: string): string {
  const url = new URL(href, 'http://localhost');
  url.searchParams.delete(ANALYZE_PARAM);
  const path = `${url.pathname}${url.search}${url.hash}`;
  return /^[a-z][a-z0-9+.-]*:/i.test(href) ? `${url.origin}${path}` : path;
}

/** Ancla del hero y campo de URL al que llevan "Analizar gratis" del menú y la barra móvil. */
export const HERO_ANCHOR = 'hero-analyzer';
export const HERO_INPUT_ID = 'hero-site-url';
