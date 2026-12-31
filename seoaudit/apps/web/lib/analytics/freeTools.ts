'use client';

import { useCallback } from 'react';
import { createFirstUseTracker, createLimitTracker } from './funnel';
import { trackEvent, type BrowserTool, type FreeTool } from './gtag';

/*
 * Eventos ya enviados, a nivel de módulo: uno por herramienta en cada carga de la página, aunque se
 * navegue sin recargar. En el servidor nunca se llaman (solo desde manejadores), así que no se
 * comparten entre visitantes.
 */
const firstLimitReach = createLimitTracker();
const firstUse = createFirstUseTracker();

/** `free_limit_reached`, una vez por herramienta en cada carga de la página. */
export function trackLimitReached(tool: FreeTool) {
  if (firstLimitReach(tool)) trackEvent('free_limit_reached', { tool });
}

/** Manejador que envía `free_tool_used` la primera vez que se usa la herramienta. Sin lo escrito. */
export function useFirstUse(tool: BrowserTool): () => void {
  return useCallback(() => {
    if (firstUse(tool)) trackEvent('free_tool_used', { tool });
  }, [tool]);
}
