import { parseSiteInput } from './input';

const KEY = 'seobab:pending-site';

/** Recuerda en esta pestaña el sitio analizado, para proponerlo en el rastreador tras el registro. */
export function rememberPendingSite(url: string): void {
  if (!url) return;
  try {
    window.sessionStorage.setItem(KEY, url);
  } catch {
    // Almacenamiento bloqueado: el registro sigue, sin la URL precargada
  }
}

/** Sitio recordado, una sola vez: se borra al leerlo. null si no hay o no es http(s). */
export function takePendingSite(): string | null {
  try {
    const value = window.sessionStorage.getItem(KEY);
    if (value === null) return null;
    window.sessionStorage.removeItem(KEY);
    const parsed = parseSiteInput(value);
    // Sin la barra que añade URL a un dominio solo: se muestra como se escribe
    return parsed.ok ? parsed.url.replace(/^(https?:\/\/[^/?#]+)\/$/, '$1') : null;
  } catch {
    return null;
  }
}
