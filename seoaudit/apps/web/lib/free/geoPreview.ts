import type { PageSeo } from '@seo-optimizer/crawler';
import { buildFallbackLlmsTxt } from './llmsTxtTool';
import type { FreeGeoPreview } from './types';

export const PREVIEW_MAX_LINES = 12;
const MAX_LINE_LENGTH = 160;

type PreviewPage = Pick<PageSeo, 'url' | 'title' | 'description'>;

const clean = (value: string | null | undefined) => value?.replace(/\s+/g, ' ').trim() || undefined;

/** Como mucho dos tercios del documento: en un sitio pequeño, 12 líneas lo mostrarían entero. */
const excerpt = (text: string) => {
  const lines = text.trimEnd().split('\n');
  return lines
    .slice(0, Math.min(PREVIEW_MAX_LINES, Math.floor((lines.length * 2) / 3)))
    .map((line) => line.slice(0, MAX_LINE_LENGTH))
    .join('\n');
};

/**
 * Inicio del llms.txt y del JSON-LD armados con las páginas analizadas, sin IA. Se recorta aquí, en
 * el servidor: el navegador nunca recibe los documentos completos. null si no hay páginas.
 */
export function buildGeoPreview(pages: readonly PreviewPage[]): FreeGeoPreview | null {
  const [home] = pages;
  if (!home) return null;
  const { origin, host } = new URL(home.url);
  const name = clean(home.title) ?? host;
  const description = clean(home.description);

  const llmsTxt = buildFallbackLlmsTxt(pages);
  const entity = { name, url: origin, description };
  const jsonLd = JSON.stringify(
    { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', ...entity }, { '@type': 'Organization', ...entity }] },
    null,
    2,
  );
  return { llmsTxt: excerpt(llmsTxt), jsonLd: excerpt(jsonLd) };
}
