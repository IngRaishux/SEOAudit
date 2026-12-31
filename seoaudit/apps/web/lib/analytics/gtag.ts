import type { FreeErrorCode } from '@/lib/free/types';
import type { AnalyzeSource } from '@/lib/landing/analyzeHandoff';
import { SIGNUP_METHOD_COOKIE } from './signupCookie';
import { analyticsLocation, analyticsReferrer, isMeasuredPath } from './urls';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Errores del análisis gratuito que se envían como fallo. La URL mal escrita es un error del campo,
 * el servicio desactivado no es un intento y el cupo agotado va como `free_limit_reached`.
 */
export type ReportableAnalysisError = Exclude<FreeErrorCode, 'INVALID_URL' | 'DISABLED' | 'QUOTA_EXCEEDED' | 'LOCKED'>;

export type FreeTool = 'crawl' | 'suggestions' | 'llms_txt';
/** Herramientas que corren solo en el navegador. */
export type BrowserTool = 'serp_simulator' | 'character_counter' | 'robots_txt';
export type UpsellPlacement = 'limit' | 'geo' | 'suggestion';
export type UpsellAction = 'plans' | 'register';
export type AgencyCtaPlacement = 'hero' | 'plan' | 'final';

/**
 * Eventos propios: el único catálogo de la propiedad. No añadir datos personales ni la URL que analiza
 * el visitante (ni sus páginas). La política de privacidad enumera estas acciones: mantenerla al día.
 */
interface AnalyticsEvents {
  /** `source`: formulario desde el que se lanzó (hero, llamada final, sección o página de contenido). */
  free_analysis_start: { source: AnalyzeSource };
  /** `page_count`: páginas con resultados. En GA4 es una métrica personalizada, no una dimensión. */
  free_analysis_complete: { source: AnalyzeSource; page_count: number };
  free_analysis_error: { code: ReportableAnalysisError };
  /** Una vez por herramienta en cada carga de la página. */
  free_limit_reached: { tool: FreeTool };
  free_suggestion_generated: Record<string, never>;
  /** Primer uso de una herramienta del navegador en cada carga de la página. Nunca lo escrito. */
  free_tool_used: { tool: BrowserTool };
  /** llms.txt entregado: con IA o con el respaldo. Nunca la URL, el dominio ni el correo. */
  llms_txt_generated: { mode: 'ai' | 'fallback'; marketing_consent: boolean };
  /** Reporte enviado por correo; nunca el correo ni el dominio. */
  free_report_requested: { marketing_consent: boolean };
  /** Acción pulsada en una invitación a mejorar del analizador. */
  upsell_click: { placement: UpsellPlacement; action: UpsellAction };
  /** "Crear cuenta gratis" en la página para agencias; con sesión no se envía. */
  agency_cta_click: { placement: AgencyCtaPlacement };
  /** Primer cambio en la calculadora de ahorro, una vez por carga. Nunca las cifras ni el resultado. */
  agency_calculator_use: Record<string, never>;
  /** Mensaje de contacto enviado; nunca el nombre, el correo ni el mensaje. */
  contact_submitted: Record<string, never>;
  /** Antes de saber si el alta termina; `sign_up` marca el alta completada. */
  sign_up_start: { method: 'email' | 'google' };
  sign_up: { method: 'email' | 'google' };
}

const SEND_TIMEOUT_MS = 2000;

let measurementId: string | null = null;
let lastLocation: string | null = null;
let pendingEvents = 0;

// gtag.js distingue sus órdenes por ser un objeto `arguments`: un array no funciona
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer!.push(arguments);
}

function setDisabled(id: string, disabled: boolean) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = disabled;
}

/** En la app no se mide nada, salvo mientras termina de enviarse un evento ya lanzado. */
function syncDisabled() {
  if (!measurementId) return;
  setDisabled(measurementId, pendingEvents === 0 && !isMeasuredPath(window.location.pathname));
}

function pageContext() {
  return {
    page_location: analyticsLocation(window.location.href),
    page_referrer: analyticsReferrer(document.referrer, window.location.origin),
  };
}

/** Solo se llama con consentimiento. */
export function enableAnalytics(id: string) {
  if (measurementId === id) return;
  measurementId = id;
  window.dataLayer = window.dataLayer ?? [];
  syncDisabled();
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  // Con `set` y no en `config`: gtag.js ya trae su propia configuración de la propiedad e ignora la
  // segunda, así que enviaría una visita automática con la URL completa (tokens incluidos)
  gtag('set', { send_page_view: false, allow_google_signals: false, ...pageContext() });
  gtag('js', new Date());
  gtag('config', id);
}

export function disableAnalytics(id: string) {
  measurementId = null;
  lastLocation = null;
  setDisabled(id, true);
  const names = document.cookie.split('; ').map((cookie) => cookie.split('=')[0]);
  const { hostname } = window.location;
  const domains = ['', `; domain=${hostname}`, `; domain=.${hostname.split('.').slice(-2).join('.')}`];
  for (const name of names.filter((n) => n === '_ga' || n.startsWith('_ga_'))) {
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/**
 * Las visitas se envían a mano, con la URL limpia. En la propiedad de Analytics debe estar apagado
 * "Cambios en la página basados en eventos del historial del navegador", o se contarían dos veces. También "Clics de salida": enviaría la URL
 * completa de los enlaces de los resultados, es decir, el sitio analizado, que la política de
 * privacidad promete no enviar. Desde el código no se puede apagar ninguna de las dos.
 */
export function trackPageView() {
  if (!measurementId) return;
  syncDisabled();
  const context = pageContext();
  gtag('set', context);
  if (!isMeasuredPath(window.location.pathname)) {
    lastLocation = null;
    return;
  }
  if (context.page_location === lastLocation) return;
  lastLocation = context.page_location;
  gtag('event', 'page_view', context);
}

export function trackEvent<Name extends keyof AnalyticsEvents>(name: Name, params: AnalyticsEvents[Name]) {
  if (!measurementId) return;
  pendingEvents += 1;
  syncDisabled();
  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    pendingEvents -= 1;
    syncDisabled();
  };
  gtag('event', name, { ...params, ...pageContext(), event_callback: settle });
  // Con un bloqueador, gtag.js no carga y event_callback nunca llega
  setTimeout(settle, SEND_TIMEOUT_MS);
}

/** Registra el alta con Google que dejó anotada el servidor. */
export function trackPendingSignup() {
  if (!measurementId) return;
  if (!document.cookie.split('; ').includes(`${SIGNUP_METHOD_COOKIE}=google`)) return;
  document.cookie = `${SIGNUP_METHOD_COOKIE}=; path=/; max-age=0`;
  trackEvent('sign_up', { method: 'google' });
}
