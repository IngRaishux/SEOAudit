import type { ArchiveKind } from './types';

const SEGMENT_KINDS: Record<string, ArchiveKind> = { category: 'category', tag: 'tag', author: 'author' };

/**
 * Página de archivo de WordPress según su URL, con las bases por defecto (`/category/`, `/tag/`,
 * `/author/`, archivos por fecha y paginación). Bases personalizadas no se reconocen.
 */
export function archiveKind(url: string): ArchiveKind | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const segments = parsed.pathname.split('/').filter(Boolean);
  // La paginación gana: /category/seo/page/2/ es una página más del mismo archivo
  const pageIndex = segments.lastIndexOf('page');
  if ((pageIndex >= 0 && /^\d+$/.test(segments[pageIndex + 1] ?? '') && pageIndex + 2 === segments.length) || /^\d+$/.test(parsed.searchParams.get('paged') ?? '')) {
    return 'pagination';
  }
  for (let i = 0; i < segments.length - 1; i++) {
    const kind = SEGMENT_KINDS[segments[i]];
    if (kind) return kind;
  }
  // Solo fecha: /2024/, /2024/05/ o /2024/05/17/
  if (segments.length >= 1 && segments.length <= 3 && /^\d{4}$/.test(segments[0]) && segments.slice(1).every((s) => /^\d{2}$/.test(s))) {
    return 'date';
  }
  return null;
}
