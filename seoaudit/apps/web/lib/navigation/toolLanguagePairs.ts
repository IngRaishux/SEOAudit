import { contentPath, toolsIndexPath, translationOf, type ContentEntry } from '@/lib/content/entries';
import type { Language } from '@/lib/i18n/ui';

/**
 * Rutas de herramientas que existen en los dos idiomas: los índices, si los dos tienen herramientas
 * publicadas, y cada herramienta con traducción publicada. `tools` debe venir de `publishedContent()`.
 */
export function toolLanguagePairs(tools: readonly ContentEntry[]): Record<Language, string>[] {
  const published = tools.filter((e) => e.kind === 'tool');
  const pairs: Record<Language, string>[] = [];
  if (published.some((e) => e.lang === 'es') && published.some((e) => e.lang === 'en')) {
    pairs.push({ es: toolsIndexPath('es'), en: toolsIndexPath('en') });
  }
  for (const entry of published.filter((e) => e.lang === 'es' && e.translation)) {
    // Ya filtrado: sin entorno, translationOf no vuelve a descartar borradores
    const translation = translationOf(published, entry, undefined);
    if (translation) pairs.push({ es: contentPath(entry), en: contentPath(translation) });
  }
  return pairs;
}
