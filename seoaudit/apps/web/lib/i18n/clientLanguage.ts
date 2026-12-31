import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, parseLanguage } from './language';
import type { Language } from './ui';

/** Idioma guardado en la cookie, que otra pestaña puede haber cambiado. */
export function cookieLanguage(): Language | null {
  const cookie = document.cookie.split('; ').find((c) => c.startsWith(`${LANGUAGE_COOKIE}=`));
  return parseLanguage(cookie?.slice(LANGUAGE_COOKIE.length + 1));
}

/**
 * Idioma actual fuera de React (toasts, peticiones): el `lang` del documento, que LanguageProvider
 * mantiene igual al de los textos en pantalla, o, sin él, la cookie.
 */
export function clientLanguage(): Language {
  if (typeof document === 'undefined') return DEFAULT_LANGUAGE;
  return parseLanguage(document.documentElement.lang) ?? cookieLanguage() ?? DEFAULT_LANGUAGE;
}
