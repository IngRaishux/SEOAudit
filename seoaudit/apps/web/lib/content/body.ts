import { allPageBodies, allPostBodies } from 'content-collections';
import { findBody as findIn, type ContentBody } from './entries';
import type { ContentKind, ContentLanguage } from './schema';

/** Cuerpo MDX compilado de un contenido. Importarlo solo desde la página del contenido. */
export function findBody(kind: ContentKind, lang: ContentLanguage, slug: string): ContentBody | undefined {
  return findIn(kind === 'page' ? allPageBodies : allPostBodies, kind, lang, slug);
}
