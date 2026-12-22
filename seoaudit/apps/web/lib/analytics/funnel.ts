import type { FreeErrorCode } from '@/lib/free/types';
import type { FreeTool, ReportableAnalysisError } from './gtag';

const NOT_REPORTED: ReadonlySet<FreeErrorCode> = new Set(['INVALID_URL', 'DISABLED', 'QUOTA_EXCEEDED', 'LOCKED']);

/**
 * Código que se envía como `free_analysis_error`, o `null` si ese fallo no se reporta: la URL mal
 * escrita es un error del campo, el servicio desactivado no es un intento y el cupo agotado se mide
 * como `free_limit_reached` y la página bloqueada es una invitación a registrarse.
 */
export function reportableAnalysisError(code: FreeErrorCode): ReportableAnalysisError | null {
  return NOT_REPORTED.has(code) ? null : (code as ReportableAnalysisError);
}

/** Devuelve `true` solo la primera vez que se alcanza el límite de cada herramienta. */
export function createLimitTracker(): (tool: FreeTool) => boolean {
  const reached = new Set<FreeTool>();
  return (tool) => {
    if (reached.has(tool)) return false;
    reached.add(tool);
    return true;
  };
}
