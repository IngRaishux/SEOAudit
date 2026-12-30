import { MDXContent } from '@content-collections/mdx/react';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { mdxComponents } from '@/components/content/mdxComponents';
import { Footer } from '@/components/landing/Footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { toolsIndexPath, type ContentEntry } from '@/lib/content';
import type { ContentBody } from '@/lib/content/entries';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import { toolJsonLd } from '@/lib/seo/publicSeo';
import { ToolCta } from './ToolCta';
import { ToolLinks } from './ToolLinks';
import { ToolWidget } from './ToolWidget';

interface ToolPageProps {
  entry: ContentEntry;
  body: ContentBody;
  /** Herramientas publicadas del mismo idioma, para los enlaces. */
  tools: readonly ContentEntry[];
  isAuthenticated: boolean;
}

/**
 * Página de una herramienta, en este orden: título, herramienta interactiva, texto MDX, enlaces a
 * las demás herramientas y llamada a la auditoría completa.
 */
export function ToolPage({ entry, body, tools, isAuthenticated }: ToolPageProps) {
  const { lang } = entry;
  const texts = getServerTranslations(lang);

  return (
    <>
      <JsonLd data={toolJsonLd(entry)} />
      <main className="bg-base-100 px-4 py-10 md:py-16">
        <article className="mx-auto max-w-4xl">
          {entry.draft && (
            <div role="note" className="alert alert-warning mb-8">
              <span>{texts.content.draftNotice}</span>
            </div>
          )}
          <Breadcrumbs
            items={[
              { name: texts.content.home, href: landingPath(lang) },
              { name: texts.tools.breadcrumb, href: toolsIndexPath(lang) },
              { name: entry.navTitle ?? entry.title, href: '#' },
            ]}
            label={texts.content.breadcrumb}
          />
          <h1 className="mt-4 mb-8 text-3xl md:text-5xl font-bold leading-tight text-base-content">{entry.title}</h1>
          {entry.tool && <ToolWidget tool={entry.tool} lang={lang} />}
          <div className="mx-auto mt-12 max-w-3xl">
            <MDXContent code={body.code} components={mdxComponents(lang)} />
          </div>
          <ToolLinks current={entry} tools={tools} />
          <ToolCta lang={lang} isAuthenticated={isAuthenticated} />
        </article>
      </main>
      <Footer texts={texts.home} lang={lang} />
    </>
  );
}
