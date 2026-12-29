import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, parseLanguage } from './language';
import type { Language } from './ui';

/** Idioma actual fuera de React (toasts, peticiones): la cookie o, sin ella, el `lang` que puso el servidor. */
export function clientLanguage(): Language {
  if (typeof document === 'undefined') return DEFAULT_LANGUAGE;
  const cookie = document.cookie.split('; ').find((c) => c.startsWith(`${LANGUAGE_COOKIE}=`));
  return (
    parseLanguage(cookie?.slice(LANGUAGE_COOKIE.length + 1)) ??
    parseLanguage(document.documentElement.lang) ??
    DEFAULT_LANGUAGE
  );
}
