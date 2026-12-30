import type { FreeErrorCode } from '@/lib/free/types';
import type { BrowserTool, FreeTool, ReportableAnalysisError } from './gtag';

const NOT_REPORTED: ReadonlySet<FreeErrorCode> = new Set(['INVALID_URL', 'DISABLED', 'QUOTA_EXCEEDED', 'LOCKED']);

/**
 * Código que se envía como `free_analysis_error`, o `null` si ese fallo no se reporta: la URL mal
 * escrita es un error del campo, el servicio desactivado no es un intento y el cupo agotado se mide
 * como `free_limit_reached` y la página bloqueada es una invitación a registrarse.
 */
export function reportableAnalysisError(code: FreeErrorCode): ReportableAnalysisError | null {
  return NOT_REPORTED.has(code) ? null : (code as ReportableAnalysisError);
}

/** Devuelve `true` solo la primera vez que se llama con cada clave. */
function createOnceTracker<Key>(): (key: Key) => boolean {
  const seen = new Set<Key>();
  return (key) => {
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  };
}

/** Devuelve `true` solo la primera vez que se alcanza el límite de cada herramienta. */
export function createLimitTracker(): (tool: FreeTool) => boolean {
  return createOnceTracker<FreeTool>();
}

/** Devuelve `true` solo la primera vez que se usa cada herramienta del navegador. */
export function createFirstUseTracker(): (tool: BrowserTool) => boolean {
  return createOnceTracker<BrowserTool>();
}
