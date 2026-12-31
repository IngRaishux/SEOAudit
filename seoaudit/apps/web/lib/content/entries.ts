import { siteUrl } from '@/lib/brand';
import type { ContentLocation } from './location';
import { blogIndexPath, contentPath, toolsIndexPath } from './paths';
import type { ContentKind, ContentLanguage, Frontmatter } from './schema';

/**
 * API del contenido sin dependencias de content-collections: funciones puras que reciben las
 * colecciones. `lib/content/index.ts` las enlaza con los datos generados; los tests usan fixtures.
 */

/** Entrada de la colección de índice: frontmatter validado + ubicación. */
export type ContentEntry = Omit<Frontmatter, 'lang' | 'slug'> & ContentLocation;

/** Entrada de la colección de cuerpo: MDX compilado. */
export interface ContentBody {
  kind: ContentKind;
  lang: ContentLanguage;
  slug: string;
  code: string;
}

export { blogIndexPath, contentPath, toolsIndexPath };

/** Entorno de Vercel (`production`, `preview`, `development`); fuera de Vercel no hay. */
export type DeployEnv = string | undefined;

export function currentDeployEnv(): DeployEnv {
  return process.env.VERCEL_ENV;
}

/** Un borrador solo se publica fuera de producción, para revisarlo en un deploy de preview. */
export function isPublished(entry: Pick<ContentEntry, 'draft'>, env: DeployEnv = currentDeployEnv()): boolean {
  return !entry.draft || env !== 'production';
}

export interface ContentFilter {
  kind?: ContentKind;
  lang?: ContentLanguage;
  env?: DeployEnv;
}

/** Contenido publicado, del más reciente al más antiguo. */
export function publishedContent(entries: readonly ContentEntry[], filter: ContentFilter = {}): ContentEntry[] {
  const env = 'env' in filter ? filter.env : currentDeployEnv();
  return entries
    .filter((entry) => (!filter.kind || entry.kind === filter.kind) && (!filter.lang || entry.lang === filter.lang))
    .filter((entry) => isPublished(entry, env))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

export function findContent(
  entries: readonly ContentEntry[],
  kind: ContentKind,
  lang: ContentLanguage,
  slug: string,
  env: DeployEnv = currentDeployEnv()
): ContentEntry | undefined {
  return entries.find((entry) => entry.kind === kind && entry.lang === lang && entry.slug === slug && isPublished(entry, env));
}

export function findBody(
  bodies: readonly ContentBody[],
  kind: ContentKind,
  lang: ContentLanguage,
  slug: string
): ContentBody | undefined {
  return bodies.find((body) => body.kind === kind && body.lang === lang && body.slug === slug);
}

/** Canonical absoluta: la explícita del frontmatter o la propia URL en el dominio principal. */
export function canonicalFor(entry: Pick<ContentEntry, 'kind' | 'lang' | 'slug' | 'canonical'>, base: URL = siteUrl()): string {
  return new URL(entry.canonical ?? contentPath(entry), base).href;
}

/** Traducción publicada del contenido (mismo tipo, otro idioma), si la declara. */
export function translationOf(
  entries: readonly ContentEntry[],
  entry: Pick<ContentEntry, 'kind' | 'lang' | 'translation'>,
  env: DeployEnv = currentDeployEnv()
): ContentEntry | undefined {
  if (!entry.translation) return undefined;
  const otherLang: ContentLanguage = entry.lang === 'es' ? 'en' : 'es';
  return findContent(entries, entry.kind, otherLang, entry.translation, env);
}
