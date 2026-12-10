import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { blogIndexPath, publishedContent } from '@/lib/content';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { pageMetadata } from '@/lib/landingMetadata';
import { BlogIndex } from './BlogIndex';

// Sin imports de `@/lib/content/body`: el índice no debe arrastrar el código MDX de los artículos

/** Índice del blog. `/en/blog` responde 404 mientras no haya artículos en inglés. */
export function blogIndexRoute(lang: Language) {
  const posts = () => publishedContent({ kind: 'post', lang });
  return {
    generateMetadata: (): Metadata => {
      const { title, description } = getServerTranslations(lang).content.blog;
      const hasBoth = (['es', 'en'] as const).every((l) => publishedContent({ kind: 'post', lang: l }).length > 0);
      return pageMetadata({
        title,
        description,
        path: blogIndexPath(lang),
        lang,
        ...(hasBoth && { alternates: { es: blogIndexPath('es'), en: blogIndexPath('en') } }),
        // Un índice vacío no aporta nada al buscador
        noindex: posts().length === 0,
      });
    },
    Page: () => {
      const list = posts();
      if (lang === 'en' && list.length === 0) notFound();
      return <BlogIndex lang={lang} posts={list} />;
    },
  };
}
