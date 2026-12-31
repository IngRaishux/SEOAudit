import type { Metadata } from 'next';
import { getServerSession } from 'next-auth/next';
import type { Session } from 'next-auth';
import { notFound } from 'next/navigation';
import { contentMetadataFor } from '@/components/content/routes';
import { findContent, publishedContent, toolsIndexPath } from '@/lib/content';
import { findBody } from '@/lib/content/body';
import { handler } from '@/lib/auth/auth';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { pageMetadata } from '@/lib/landingMetadata';
import { ToolPage } from './ToolPage';
import { ToolsIndex } from './ToolsIndex';

/**
 * Rutas de las herramientas (`app/herramientas`, `app/en/tools`): cada archivo de ruta solo fija el
 * idioma. Un índice sin herramientas publicadas en su idioma responde 404, igual que el menú lo oculta.
 */

type SlugParams = { params: Promise<{ slug: string }> };

const publishedTools = (lang: Language) =>
  publishedContent({ kind: 'tool', lang }).sort((a, b) => a.title.localeCompare(b.title, lang));

export function toolsIndexRoute(lang: Language) {
  return {
    generateMetadata: (): Metadata => {
      const t = getServerTranslations(lang).tools.index;
      const hasBoth = (['es', 'en'] as const).every((l) => publishedTools(l).length > 0);
      return pageMetadata({
        title: t.title,
        description: t.metaDescription,
        path: toolsIndexPath(lang),
        lang,
        ...(hasBoth && { alternates: { es: toolsIndexPath('es'), en: toolsIndexPath('en') } }),
      });
    },
    Page: () => {
      const tools = publishedTools(lang);
      if (tools.length === 0) notFound();
      return <ToolsIndex lang={lang} tools={tools} />;
    },
  };
}

export function toolRoute(lang: Language) {
  const load = async ({ params }: SlugParams) => {
    const { slug } = await params;
    const entry = findContent('tool', lang, slug);
    const body = entry && findBody('tool', lang, slug);
    if (!entry || !body) notFound();
    return { entry, body };
  };

  return {
    generateStaticParams: () => publishedTools(lang).map((entry) => ({ slug: entry.slug })),
    generateMetadata: async (props: SlugParams): Promise<Metadata> => contentMetadataFor((await load(props)).entry),
    Page: async (props: SlugParams) => {
      const { entry, body } = await load(props);
      // Sesión en el servidor: la llamada final no parpadea mientras carga useSession
      const session = (await getServerSession(handler)) as Session | null;
      return <ToolPage entry={entry} body={body} tools={publishedTools(lang)} isAuthenticated={Boolean(session?.user)} />;
    },
  };
}
