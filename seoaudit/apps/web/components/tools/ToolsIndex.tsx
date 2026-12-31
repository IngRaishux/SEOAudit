import Link from 'next/link';
import { Footer } from '@/components/landing/Footer';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { contentPath, toolsIndexPath, type ContentEntry } from '@/lib/content';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { toolsIndexJsonLd } from '@/lib/seo/publicSeo';

/** Índice de herramientas de un idioma: un título y una tarjeta por herramienta publicada. */
export function ToolsIndex({ lang, tools }: { lang: Language; tools: readonly ContentEntry[] }) {
  const texts = getServerTranslations(lang);
  const t = texts.tools;

  return (
    <>
      <JsonLd data={toolsIndexJsonLd(lang, tools)} />
      <main className="bg-base-100 px-4 py-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs
            items={[
              { name: texts.content.home, href: landingPath(lang) },
              { name: t.breadcrumb, href: toolsIndexPath(lang) },
            ]}
            label={texts.content.breadcrumb}
          />
          <h1 className="mt-4 mb-10 text-3xl md:text-5xl font-bold text-base-content">{t.index.title}</h1>
          <ul className="grid gap-6 sm:grid-cols-2">
            {tools.map((tool) => (
              <li key={tool.slug}>
                <article className="card h-full bg-base-100 border border-base-300 shadow-sm">
                  <div className="card-body">
                    <h2 className="card-title text-xl text-base-content">
                      <Link href={contentPath(tool)} className="link link-hover">
                        {tool.navTitle ?? tool.title}
                      </Link>
                    </h2>
                    {tool.navTitle && <p className="text-base-content/70">{tool.title}</p>}
                    <div className="card-actions justify-end">
                      <Link
                        href={contentPath(tool)}
                        className="btn btn-primary btn-sm"
                        aria-label={`${t.index.open}: ${tool.navTitle ?? tool.title}`}
                      >
                        {t.index.open}
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer texts={texts.home} lang={lang} />
    </>
  );
}
