'use client';

import { Fragment } from 'react';
import type { Language } from '@/lib/i18n/ui';
import { useCurrentLanguage, useI18n } from '@/lib/i18n/useI18n';

/** Rutas publicadas de los términos y del aviso de privacidad: el formulario es cliente y no puede leerlas. */
export type LegalPaths = Record<Language, { terms?: string; privacy?: string }>;

/** Aceptación al crear la cuenta. Los enlaces abren otra pestaña para no perder lo escrito. */
export function LegalNotice({ paths }: { paths: LegalPaths }) {
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);
  const { terms, privacy } = paths[lang];
  if (!terms && !privacy) return null;

  const template = t(`register.legalNotice.${terms && privacy ? 'both' : terms ? 'termsOnly' : 'privacyOnly'}`);
  const hrefs: Record<string, string | undefined> = { terms, privacy };

  return (
    <p className="text-center text-xs text-base-content/70">
      {template.split(/\{\{(\w+)\}\}/).map((part, index) =>
        index % 2 === 0 ? (
          <Fragment key={index}>{part}</Fragment>
        ) : (
          <a key={index} href={hrefs[part]} target="_blank" rel="noopener" className="link text-base-content">
            {t(`register.legalNotice.${part}`)}
            <span className="sr-only"> {t('register.legalNotice.newTab')}</span>
          </a>
        ),
      )}
    </p>
  );
}
