import { CONTENT_DIRECTORIES } from './location';
import type { ContentEntry } from './entries';
import type { ContentKind, ContentLanguage } from './schema';

/** Entradas de prueba para los tests de contenido y SEO (no se usan en la app). */
export function entry(kind: ContentKind, lang: ContentLanguage, slug: string, extra: Partial<ContentEntry> = {}): ContentEntry {
  return {
    kind,
    lang,
    slug,
    file: `${CONTENT_DIRECTORIES[kind]}/${lang}/${slug}.mdx`,
    title: `Título ${slug}`,
    description: `Descripción ${slug}`,
    publishedAt: '2026-12-01',
    draft: false,
    noindex: false,
    ...extra,
  };
}

/** Las tres piezas de la fase 1 (solo en español) más un par traducido en inglés. */
export const FIXTURE_ENTRIES: ContentEntry[] = [
  entry('page', 'es', 'auditoria-seo-gratis', { translation: 'free-seo-audit' }),
  entry('page', 'en', 'free-seo-audit', { translation: 'auditoria-seo-gratis' }),
  entry('page', 'es', 'auditoria-seo-wordpress'),
  entry('post', 'es', 'cuanto-cuesta-auditoria-seo-mexico', { publishedAt: '2026-12-05', updatedAt: '2026-12-08' }),
  entry('post', 'es', 'borrador', { draft: true, publishedAt: '2026-12-07' }),
  entry('post', 'en', 'how-much-seo-audit', { publishedAt: '2026-12-06' }),
];
