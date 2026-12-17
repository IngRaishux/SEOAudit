import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { contentPath, findContent, publishedContent, translationOf, type ContentEntry } from '@/lib/content';
import { findBody } from '@/lib/content/body';
import type { ContentKind } from '@/lib/content/schema';
import type { Language } from '@/lib/i18n/ui';
import { pageMetadata } from '@/lib/landingMetadata';
import { ContentPage } from './ContentPage';

/**
 * Lógica compartida de las rutas de contenido (importa los cuerpos MDX: el índice del blog vive
 * aparte, en `blogRoute.tsx`, para no cargarlos). Cada archivo de ruta (`app/[slug]`,
 * `app/en/[slug]`, `app/blog/[slug]`, `app/en/blog/[slug]`) solo fija tipo e idioma.
 */

type SlugParams = { params: Promise<{ slug: string }> };

export function contentMetadataFor(entry: ContentEntry): Metadata {
  const translation = translationOf(entry);
  return pageMetadata({
    title: entry.title,
    description: entry.description,
    path: entry.canonical ?? contentPath(entry),
    lang: entry.lang,
    ...(translation && {
      alternates:
        entry.lang === 'es'
          ? { es: contentPath(entry), en: contentPath(translation) }
          : { es: contentPath(translation), en: contentPath(entry) },
    }),
    ...(entry.kind === 'post' && {
      article: {
        publishedTime: entry.publishedAt,
        modifiedTime: entry.updatedAt ?? entry.publishedAt,
        ...(entry.author && { authors: [entry.author] }),
      },
    }),
    noindex: entry.draft || entry.noindex,
  });
}

export function contentRoute(kind: ContentKind, lang: Language) {
  const load = async ({ params }: SlugParams) => {
    const { slug } = await params;
    const entry = findContent(kind, lang, slug);
    const body = entry && findBody(kind, lang, slug);
    if (!entry || !body) notFound();
    return { entry, body };
  };

  return {
    generateStaticParams: () => publishedContent({ kind, lang }).map((entry) => ({ slug: entry.slug })),
    generateMetadata: async (props: SlugParams): Promise<Metadata> => contentMetadataFor((await load(props)).entry),
    Page: async (props: SlugParams) => {
      const { entry, body } = await load(props);
      return <ContentPage entry={entry} body={body} />;
    },
  };
}
