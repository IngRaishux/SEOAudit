import { MDXContent } from '@content-collections/mdx/react';
import { Footer } from '@/components/landing/Footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { blogIndexPath, type ContentEntry } from '@/lib/content';
import type { ContentBody } from '@/lib/content/entries';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import { contentJsonLd } from '@/lib/seo/publicSeo';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';
import { fill, formatContentDate } from './format';
import { mdxComponents } from './mdxComponents';

/**
 * Plantilla común de páginas de contenido y artículos: migas de pan, H1 con el título del
 * frontmatter (el MDX empieza en H2), fechas en los artículos, cuerpo MDX y pie del sitio.
 */
export function ContentPage({ entry, body }: { entry: ContentEntry; body: ContentBody }) {
  const { lang } = entry;
  const texts = getServerTranslations(lang);
  const t = texts.content;
  const crumbs: Crumb[] = [
    { name: t.home, href: landingPath(lang) },
    ...(entry.kind === 'post' ? [{ name: t.blog.title, href: blogIndexPath(lang) }] : []),
    { name: entry.title, href: '#' },
  ];

  return (
    <>
      <JsonLd data={contentJsonLd(entry)} />
      <main className="bg-base-100 px-4 py-10 md:py-16">
        <article className="mx-auto max-w-3xl">
          {entry.draft && (
            <div role="note" className="alert alert-warning mb-8">
              <span>{t.draftNotice}</span>
            </div>
          )}
          <Breadcrumbs items={crumbs} label={t.breadcrumb} />
          <header className="mt-4 mb-8">
            <h1 className="text-3xl md:text-5xl font-bold leading-tight text-base-content">{entry.title}</h1>
            <p className="mt-4 text-lg text-base-content/70">{entry.description}</p>
            {entry.kind === 'post' && (
              <p className="mt-4 text-sm text-base-content/60">
                <time dateTime={entry.publishedAt}>{fill(t.publishedOn, { date: formatContentDate(entry.publishedAt, lang) })}</time>
                {entry.updatedAt && entry.updatedAt !== entry.publishedAt && (
                  <>
                    {' · '}
                    <time dateTime={entry.updatedAt}>{fill(t.updatedOn, { date: formatContentDate(entry.updatedAt, lang) })}</time>
                  </>
                )}
              </p>
            )}
          </header>
          <MDXContent code={body.code} components={mdxComponents(lang)} />
        </article>
      </main>
      <Footer texts={texts.home} lang={lang} />
    </>
  );
}
