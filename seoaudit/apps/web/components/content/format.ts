import type { Language } from '@/lib/i18n/ui';

/** Fecha `YYYY-MM-DD` legible en el idioma de la página (UTC: la fecha no cambia por zona horaria). */
export function formatContentDate(isoDate: string, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`)
  );
}

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key] ?? ''));
