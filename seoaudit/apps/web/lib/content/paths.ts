import type { ContentKind, ContentLanguage } from './schema';

// Sin imports con alias `@/`: este módulo lo usa también `content-collections.ts`

/** Índice del blog de un idioma: `/blog` o `/en/blog`. */
export function blogIndexPath(lang: ContentLanguage): string {
  return lang === 'en' ? '/en/blog' : '/blog';
}

/** Ruta del contenido: `/<slug>`, `/en/<slug>`, `/blog/<slug>` o `/en/blog/<slug>`. */
export function contentPath(entry: { kind: ContentKind; lang: ContentLanguage; slug: string }): string {
  if (entry.kind === 'post') return `${blogIndexPath(entry.lang)}/${entry.slug}`;
  return entry.lang === 'en' ? `/en/${entry.slug}` : `/${entry.slug}`;
}
