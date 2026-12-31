import { allPageIndices, allPostIndices, allToolIndices } from 'content-collections';
import {
  findContent as findIn,
  publishedContent as publishedIn,
  translationOf as translationIn,
  type ContentEntry,
  type ContentFilter,
} from './entries';
import type { ContentKind, ContentLanguage } from './schema';

/**
 * Contenido generado por content-collections (solo las colecciones de índice: sin cuerpos).
 * El cuerpo compilado se carga aparte con `lib/content/body.ts`, solo en la página del contenido.
 */
export const ALL_CONTENT: readonly ContentEntry[] = [...allPageIndices, ...allPostIndices, ...allToolIndices];

export function publishedContent(filter: Omit<ContentFilter, 'env'> = {}): ContentEntry[] {
  return publishedIn(ALL_CONTENT, filter);
}

export function findContent(kind: ContentKind, lang: ContentLanguage, slug: string): ContentEntry | undefined {
  return findIn(ALL_CONTENT, kind, lang, slug);
}

export function translationOf(entry: ContentEntry): ContentEntry | undefined {
  return translationIn(ALL_CONTENT, entry);
}

export { blogIndexPath, canonicalFor, contentPath, isPublished, toolsIndexPath } from './entries';
export type { ContentEntry } from './entries';
export type { ContentKind, ContentLanguage } from './schema';
