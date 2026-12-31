import { PRIVATE_PATHS, PRIVATE_SEGMENTS } from '../seo/privatePaths';
import type { ContentLocation } from './location';
import { contentPath } from './paths';
import { ContentError } from './schema';

// Sin imports con alias `@/`: este módulo lo usa también `content-collections.ts`

/** Lo mínimo de una entrada para las validaciones de conjunto. */
export type ValidatableEntry = ContentLocation & { translation?: string };

/**
 * Primeros segmentos que una página de contenido no puede usar: las rutas de la aplicación
 * (todas están en PRIVATE_PATHS, ver el test de `app/`), `api`, `en`, `blog`, la página para agencias
 * y el índice de herramientas en cada idioma, cuya ruta estática taparía al contenido.
 */
export const RESERVED_SEGMENTS = new Set([
  ...PRIVATE_SEGMENTS,
  'api',
  'en',
  'blog',
  'agencias',
  'agencies',
  'herramientas',
  'tools',
]);

/**
 * Validaciones que necesitan ver todas las entradas de un tipo a la vez. Lanza un ContentError
 * con todos los problemas encontrados, nombrando los archivos implicados.
 */
export function validateContentSet(entries: readonly ValidatableEntry[]): void {
  const problems: string[] = [];
  const byKey = new Map<string, ValidatableEntry>();
  const key = (e: Pick<ValidatableEntry, 'kind' | 'lang' | 'slug'>) => `${e.kind}:${e.lang}:${e.slug}`;

  for (const entry of entries) {
    const existing = byKey.get(key(entry));
    if (existing) problems.push(`${entry.file}: slug duplicado, ya lo usa ${existing.file}`);
    else byKey.set(key(entry), entry);

    if (entry.kind === 'page' && RESERVED_SEGMENTS.has(entry.slug)) {
      problems.push(`${entry.file}: el slug "${entry.slug}" está reservado por una ruta de la aplicación`);
    }

    // robots.txt compara por prefijo: Disallow: /sites también bloquea /sites-web-mexico
    const path = contentPath(entry);
    const blockedBy = PRIVATE_PATHS.find((privatePath) => path.startsWith(privatePath));
    if (blockedBy) {
      problems.push(`${entry.file}: la ruta ${path} empieza por "${blockedBy}", que robots.txt bloquea`);
    }
  }

  for (const entry of entries) {
    if (!entry.translation) continue;
    const otherLang = entry.lang === 'es' ? 'en' : 'es';
    const sameLang = byKey.get(key({ kind: entry.kind, lang: entry.lang, slug: entry.translation }));
    const target = byKey.get(key({ kind: entry.kind, lang: otherLang, slug: entry.translation }));
    if (!target) {
      const detail = sameLang
        ? `apunta a ${sameLang.file}, que está en el mismo idioma`
        : `no existe "${entry.translation}" del mismo tipo en ${otherLang}/`;
      problems.push(`${entry.file}: traducción no válida, ${detail}`);
    } else if (target.translation !== entry.slug) {
      problems.push(`${entry.file}: traducción no recíproca, ${target.file} no la declara como su traducción`);
    }
  }

  if (problems.length > 0) {
    throw new ContentError('contenido', `\n- ${problems.join('\n- ')}`);
  }
}
