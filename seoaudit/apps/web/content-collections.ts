import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import { z } from 'zod';
import { CONTENT_DIRECTORIES, locateContent } from './lib/content/location';
import { frontmatterSchemaFor, type ContentKind } from './lib/content/schema';
import { validateContentSet } from './lib/content/validate';

/**
 * Contenido MDX de `content/`. Cada tipo tiene dos colecciones sobre los mismos archivos:
 * - índice: solo frontmatter (parser `frontmatter-only`); la usan el índice del blog, el sitemap,
 *   llms.txt, el pie y generateStaticParams, que así no cargan el cuerpo de cada artículo;
 * - cuerpo: el MDX compilado; solo lo importa la página del contenido.
 * El tipo, el idioma y el slug salen de la ruta del archivo (`es/<slug>.mdx`). Las herramientas
 * (`content/herramientas`) exigen además el campo `tool`.
 */

function indexCollection<TName extends string>(name: TName, kind: ContentKind) {
  return defineCollection({
    name,
    directory: CONTENT_DIRECTORIES[kind],
    include: '**/*.mdx',
    parser: 'frontmatter-only',
    schema: frontmatterSchemaFor(kind),
    transform: ({ _meta, lang: declaredLang, slug: declaredSlug, ...frontmatter }) => {
      const location = locateContent(kind, _meta.filePath, { lang: declaredLang, slug: declaredSlug });
      return { ...frontmatter, ...location };
    },
    // Slugs duplicados o reservados y traducciones rotas rompen el build con los archivos implicados
    onSuccess: (documents) => validateContentSet(documents),
  });
}

function bodyCollection<TName extends string>(name: TName, kind: ContentKind) {
  return defineCollection({
    name,
    directory: CONTENT_DIRECTORIES[kind],
    include: '**/*.mdx',
    // La validación del frontmatter la hace la colección de índice; aquí solo importa el cuerpo
    schema: z.object({ content: z.string() }).passthrough(),
    transform: async (document, context) => {
      const { lang, slug } = locateContent(kind, document._meta.filePath);
      return { kind, lang, slug, code: await compileMDX(context, document) };
    },
  });
}

export default defineConfig({
  content: [
    indexCollection('pageIndex', 'page'),
    bodyCollection('pageBody', 'page'),
    indexCollection('postIndex', 'post'),
    bodyCollection('postBody', 'post'),
    indexCollection('toolIndex', 'tool'),
    bodyCollection('toolBody', 'tool'),
  ],
});
