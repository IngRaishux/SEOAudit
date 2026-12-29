'use client';

import { createContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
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
  const pathname = usePathname() ?? '';

  // Al navegar, el layout conserva este estado: si otra pestaña cambió el idioma, se vuelve a leer.
  // Sin router.refresh(): si esa petición falla, Next recarga la página y se pierde lo escrito. Por
  // eso los textos de las páginas de servidor van en <TranslatedText>
  const [syncedPath, setSyncedPath] = useState(pathname);
  if (syncedPath !== pathname) {
    setSyncedPath(pathname);
    setLanguageState(routeLanguageForPath(pathname) ?? cookieLanguage() ?? language);
  }

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
