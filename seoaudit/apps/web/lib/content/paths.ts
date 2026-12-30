import type { ContentKind, ContentLanguage } from './schema';

// Sin imports con alias `@/`: este módulo lo usa también `content-collections.ts`

/** Índice del blog de un idioma: `/blog` o `/en/blog`. */
export function blogIndexPath(lang: ContentLanguage): string {
  return lang === 'en' ? '/en/blog' : '/blog';
}

/** Índice de herramientas de un idioma: `/herramientas` o `/en/tools`. */
export function toolsIndexPath(lang: ContentLanguage): string {
  return lang === 'en' ? '/en/tools' : '/herramientas';
}

/**
 * Ruta del contenido: `/<slug>`, `/en/<slug>`, `/blog/<slug>`, `/en/blog/<slug>`,
 * `/herramientas/<slug>` o `/en/tools/<slug>`.
 */
export function contentPath(entry: { kind: ContentKind; lang: ContentLanguage; slug: string }): string {
  if (entry.kind === 'post') return `${blogIndexPath(entry.lang)}/${entry.slug}`;
  if (entry.kind === 'tool') return `${toolsIndexPath(entry.lang)}/${entry.slug}`;
  return entry.lang === 'en' ? `/en/${entry.slug}` : `/${entry.slug}`;
}
