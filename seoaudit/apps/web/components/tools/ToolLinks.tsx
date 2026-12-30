import Link from 'next/link';
import { contentPath, type ContentEntry } from '@/lib/content';
import { getServerTranslations } from '@/lib/i18n/server';

/** Enlaces a las demás herramientas publicadas del idioma. */
export function ToolLinks({ current, tools }: { current: ContentEntry; tools: readonly ContentEntry[] }) {
  const others = tools.filter((tool) => tool.slug !== current.slug);
  if (others.length === 0) return null;
  const t = getServerTranslations(current.lang).tools;

  return (
    <nav aria-labelledby="tool-links-title" className="mt-16">
      <h2 id="tool-links-title" className="mb-4 text-2xl font-bold text-base-content">
        {t.related}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {others.map((tool) => (
          <li key={tool.slug}>
            <Link
              href={contentPath(tool)}
              className="card card-compact bg-base-100 border border-base-300 hover:border-primary transition-colors"
            >
              <span className="card-body font-semibold text-base-content">{tool.navTitle ?? tool.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
