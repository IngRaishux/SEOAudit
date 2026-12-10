import Link from 'next/link';
import { Footer } from '@/components/landing/Footer';
import { contentPath, type ContentEntry } from '@/lib/content';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { fill, formatContentDate } from './format';

/** Índice del blog de un idioma: artículos del más reciente al más antiguo. */
export function BlogIndex({ lang, posts }: { lang: Language; posts: ContentEntry[] }) {
  const texts = getServerTranslations(lang);
  const t = texts.content;

  return (
    <>
      <main className="bg-base-100 px-4 py-10 md:py-16">
        <div className="mx-auto max-w-3xl">
          <header className="mb-10">
            <h1 className="text-3xl md:text-5xl font-bold text-base-content">{t.blog.title}</h1>
            <p className="mt-4 text-lg text-base-content/70">{t.blog.description}</p>
          </header>
          {posts.length === 0 ? (
            <p className="text-base-content/70">{t.blog.empty}</p>
          ) : (
            <ul className="space-y-6">
              {posts.map((post) => (
                <li key={post.slug}>
                  <article className="card bg-base-100 border border-base-300 shadow-sm">
                    <div className="card-body">
                      <p className="text-sm text-base-content/60">
                        <time dateTime={post.publishedAt}>
                          {fill(t.publishedOn, { date: formatContentDate(post.publishedAt, lang) })}
                        </time>
                      </p>
                      <h2 className="card-title text-xl md:text-2xl text-base-content">
                        <Link href={contentPath(post)} className="link link-hover">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="text-base-content/70">{post.description}</p>
                      <div className="card-actions justify-end">
                        <Link href={contentPath(post)} className="btn btn-primary btn-sm" aria-label={`${t.blog.readMore}: ${post.title}`}>
                          {t.blog.readMore}
                        </Link>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer texts={texts.home} lang={lang} />
    </>
  );
}
