import {
  CONTENT_LANGUAGES,
  ContentError,
  SLUG_PATTERN,
  type ContentKind,
  type ContentLanguage,
  type Frontmatter,
} from './schema';

/** Carpeta de `content/` de cada tipo de contenido. */
export const CONTENT_DIRECTORIES: Record<ContentKind, string> = {
  page: 'content/paginas',
  post: 'content/blog',
  tool: 'content/herramientas',
};

export interface ContentLocation {
  kind: ContentKind;
  lang: ContentLanguage;
  slug: string;
  /** Ruta del archivo desde la raíz de la app, para los mensajes de error. */
  file: string;
}

/**
 * Tipo, idioma y slug de un archivo a partir de su ruta dentro de la carpeta del tipo
 * (`es/auditoria-seo-gratis.mdx`). La ubicación manda: el frontmatter solo puede repetirla.
 */
export function locateContent(kind: ContentKind, relativePath: string, declared?: Pick<Frontmatter, 'lang' | 'slug'>): ContentLocation {
  const file = `${CONTENT_DIRECTORIES[kind]}/${relativePath}`;
  const parts = relativePath.split('/');
  if (parts.length !== 2) {
    throw new ContentError(file, 'el archivo debe estar directamente en la carpeta de su idioma (es/ o en/)');
  }
  const [langDir, fileName] = parts;
  if (!(CONTENT_LANGUAGES as readonly string[]).includes(langDir)) {
    throw new ContentError(file, `carpeta de idioma no válida "${langDir}": usa es/ o en/`);
  }
  const lang = langDir as ContentLanguage;
  const slug = fileName.replace(/\.mdx$/, '');
  if (!SLUG_PATTERN.test(slug)) {
    throw new ContentError(file, `nombre de archivo no válido "${fileName}": usa minúsculas, dígitos y guiones`);
  }
  if (declared?.lang && declared.lang !== lang) {
    throw new ContentError(file, `lang: el frontmatter declara "${declared.lang}" pero el archivo está en ${langDir}/`);
  }
  if (declared?.slug && declared.slug !== slug) {
    throw new ContentError(file, `slug: el frontmatter declara "${declared.slug}" pero el archivo se llama ${fileName}`);
  }
  return { kind, lang, slug, file };
}
