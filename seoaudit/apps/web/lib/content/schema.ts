import { z } from 'zod';
import { TOOL_IDS } from '../tools/registry';

/**
 * Frontmatter del contenido MDX (páginas de contenido y artículos del blog). El tipo, el idioma y
 * el slug salen de la ubicación del archivo; `lang` y `slug` pueden repetirse aquí, pero si no
 * coinciden con la ubicación el build falla (ver `content-collections.ts`).
 */

export const CONTENT_LANGUAGES = ['es', 'en'] as const;
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];

export const CONTENT_KINDS = ['page', 'post', 'tool'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/** Slug de URL: minúsculas, dígitos y guiones, sin guion al principio ni al final. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const slug = z.string().regex(SLUG_PATTERN, 'Slug no válido: usa minúsculas, dígitos y guiones');

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Fecha del frontmatter. YAML convierte `2026-12-09` (sin comillas) en Date; se acepta también como
 * texto. Siempre se normaliza a `YYYY-MM-DD` para que el dato generado sea serializable.
 */
const isoDate = z
  .union([z.string(), z.date()])
  .transform((value, ctx) => {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Fecha no válida' });
        return z.NEVER;
      }
      return value.toISOString().slice(0, 10);
    }
    const parsed = new Date(`${value}T00:00:00Z`);
    if (!ISO_DATE.test(value) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Fecha no válida: usa el formato YYYY-MM-DD' });
      return z.NEVER;
    }
    return value;
  });

/** Canonical explícita: URL absoluta http(s) o ruta que empieza por `/`. */
const canonical = z
  .string()
  .refine((value) => value.startsWith('/') || /^https?:\/\//.test(value), 'Canonical no válida: usa una URL absoluta o una ruta que empiece por /');

const baseFrontmatter = z.object({
  title: z.string().trim().min(1, 'Falta el título'),
  /** Nombre corto para enlaces de navegación (pie); sin él se usa el título. */
  navTitle: z.string().trim().min(1).max(40, 'navTitle: máximo 40 caracteres').optional(),
  description: z.string().trim().min(1, 'Falta la descripción'),
  publishedAt: isoDate,
  updatedAt: isoDate.optional(),
  canonical: canonical.optional(),
  author: z.string().trim().min(1).optional(),
  /** Slug de la traducción en el otro idioma, del mismo tipo. */
  translation: slug.optional(),
  draft: z.boolean().default(false),
  /** Página pública que no debe indexarse (legales): fuera del sitemap, de llms.txt y de "Recursos". */
  noindex: z.boolean().default(false),
  lang: z.enum(CONTENT_LANGUAGES).optional(),
  slug: slug.optional(),
});

/** Frontmatter de páginas y artículos. */
export const frontmatterSchema = baseFrontmatter.strict();

/** Frontmatter de las herramientas: además exige qué herramienta interactiva se muestra. */
export const toolFrontmatterSchema = baseFrontmatter
  .extend({
    tool: z.enum(TOOL_IDS, {
      errorMap: () => ({ message: `Herramienta desconocida: usa ${TOOL_IDS.join(', ')}` }),
    }),
  })
  .strict();

export function frontmatterSchemaFor(kind: ContentKind) {
  return kind === 'tool' ? toolFrontmatterSchema : frontmatterSchema;
}

export type Frontmatter = z.output<typeof frontmatterSchema> & { tool?: z.output<typeof toolFrontmatterSchema>['tool'] };

/** Error de contenido que nombra el archivo y, si aplica, el campo. */
export class ContentError extends Error {
  constructor(file: string, message: string) {
    super(`${file}: ${message}`);
    this.name = 'ContentError';
  }
}

/** Valida un frontmatter fuera de content-collections (tests y validaciones de conjunto). */
export function parseFrontmatter(file: string, data: unknown, kind: ContentKind = 'page'): Frontmatter {
  const result = frontmatterSchemaFor(kind).safeParse(data);
  if (result.success) return result.data;
  const details = result.error.issues
    .map((issue) => `${issue.path.join('.') || '(raíz)'}: ${issue.message}`)
    .join('; ');
  throw new ContentError(file, details);
}
