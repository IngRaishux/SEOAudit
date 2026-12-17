import { PRIVATE_SEGMENTS } from '@/lib/seo/privatePaths';

// Login y registro no se indexan, pero sí se miden: son parte del embudo de captación
const MEASURED_SEGMENTS = new Set(['login', 'register']);
const UNMEASURED_SEGMENTS = new Set(PRIVATE_SEGMENTS.filter((segment) => !MEASURED_SEGMENTS.has(segment)));

/** Solo se miden las páginas públicas: las de la app llevan ids de clientes y tokens en la URL. */
export function isMeasuredPath(pathname: string): boolean {
  const segment = pathname.split('/').filter(Boolean)[0];
  return !segment || !UNMEASURED_SEGMENTS.has(segment);
}

/** URL sin parámetros, salvo los de campaña: `?invite=<token>` nunca debe llegar a Analytics. */
export function analyticsLocation(href: string): string {
  const url = new URL(href);
  const params = new URLSearchParams();
  url.searchParams.forEach((value, key) => {
    if (key.startsWith('utm_') || key === 'gclid') params.append(key, value);
  });
  const query = params.toString();
  return url.origin + (isMeasuredPath(url.pathname) ? url.pathname : '/') + (query ? `?${query}` : '');
}

/** Referencia externa tal cual; la interna se limpia igual que la URL de la página. */
export function analyticsReferrer(referrer: string, origin: string): string {
  if (!referrer) return '';
  try {
    return new URL(referrer).origin === origin ? analyticsLocation(referrer) : referrer;
  } catch {
    return '';
  }
}
