'use client';

import { createContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { Language } from './ui';
import { cookieLanguage } from './clientLanguage';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGE_EVENT,
  languageCookie,
  parseLanguage,
  routeLanguageForPath,
} from './language';

export const LanguageContext = createContext<Language>(DEFAULT_LANGUAGE);

/**
 * Recibe el idioma que el servidor ya usó para renderizar, así la hidratación coincide.
 * Se actualiza cuando setLanguage() dispara el evento de cambio y al navegar a otra página.
 */
export function LanguageProvider({ initialLanguage, children }: { initialLanguage: Language; children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const router = useRouter();
  const pathname = usePathname() ?? '';

  // Al navegar, el servidor vuelve a leer la URL o la cookie, pero el layout conserva este estado:
  // si otra pestaña cambió el idioma, la página saldría mezclada
  const [syncedPath, setSyncedPath] = useState(pathname);
  if (syncedPath !== pathname) {
    setSyncedPath(pathname);
    setLanguageState(routeLanguageForPath(pathname) ?? cookieLanguage() ?? language);
  }

  useEffect(() => {
    if (document.documentElement.lang === language) return;
    document.documentElement.lang = language;
    // Los textos del servidor pueden estar en el idioma anterior (con «Atrás» salen de la caché del
    // router): se piden otra vez, sin perder el estado de la página
    router.refresh();
  }, [language, router]);

  useEffect(() => {
    const onChange = (event: Event) => {
      const next = parseLanguage((event as CustomEvent<string>).detail);
      if (next) setLanguageState(next);
    };
    window.addEventListener(LANGUAGE_EVENT, onChange);

    // Quien eligió idioma antes de usar la cookie solo lo tiene en localStorage: se migra una vez
    if (!cookieLanguage()) {
      try {
        const stored = parseLanguage(localStorage.getItem(LANGUAGE_COOKIE));
        if (stored) {
          document.cookie = languageCookie(stored);
          if (stored !== initialLanguage) window.dispatchEvent(new CustomEvent(LANGUAGE_EVENT, { detail: stored }));
        }
      } catch {
        // localStorage bloqueado: se queda el idioma del servidor
      }
    }
    return () => window.removeEventListener(LANGUAGE_EVENT, onChange);
  }, [initialLanguage]);

  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}
