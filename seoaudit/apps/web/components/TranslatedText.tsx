'use client';

import { formatMessage } from '@/lib/i18n/format';
import type { Language } from '@/lib/i18n/ui';
import { useCurrentLanguage, useI18n } from '@/lib/i18n/useI18n';

type Value = string | number | Record<Language, string | number>;

interface TranslatedTextProps {
  path: string;
  /** Valores de los marcadores `{nombre}`; los que dependen del idioma (fechas, roles) llegan en los dos. */
  values?: Record<string, Value>;
  fallback?: string;
}

/**
 * Texto traducido para páginas de servidor. Sigue el idioma en pantalla sin pedir nada al servidor:
 * con «Atrás», la caché del router puede devolver una página pintada en el idioma anterior.
 */
export function TranslatedText({ path, values = {}, fallback }: TranslatedTextProps) {
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);
  const resolved = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, typeof value === 'object' ? value[lang] : value])
  );
  return formatMessage(t(path, fallback), resolved);
}
