import { z } from 'zod';
import type { JsonModel } from '@/lib/geo/ai';
import { renderLlmsTxt, type LlmsLink } from '@/lib/geo/llmsTxt';
import type { FreeJobLlmsTxt, FreeJobPage } from '@/lib/models/FreeJob';
import { FREE_LIMITS } from './config';

/** Lo único de cada página que llega a la IA: nunca el HTML ni el texto. */
export type LlmsTxtPage = Pick<FreeJobPage, 'url' | 'title' | 'description'> & { htmlLang?: string | null };

/** Tiempo máximo de la IA: con el rastreo, tiene que caber en el maxDuration de la ruta (300 s). */
export const LLMS_TXT_AI_TIMEOUT_MS = 60_000;

const clean = (value: string | null | undefined) => value?.replace(/\s+/g, ' ').trim() || undefined;
const urlKey = (url: string) => url.replace(/\/+$/, '');

/** llms.txt sin IA: título y descripción de la portada y un enlace por página rastreada. */
export function buildFallbackLlmsTxt(pages: readonly LlmsTxtPage[]): string {
  const [home] = pages;
  if (!home) throw new Error('No pages to build an llms.txt');
  const { host } = new URL(home.url);
  return renderLlmsTxt({
    title: clean(home.title) ?? host,
    summary: clean(home.description),
    details: [],
    sections: [
      {
        title: host,
        links: pages.slice(0, FREE_LIMITS.llmsTxtPages).map((page) => ({
          title: clean(page.title) ?? page.url,
          url: page.url,
          description: clean(page.description),
        })),
      },
    ],
  });
}

const responseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  summary: z.string().trim().max(1000),
  sections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        links: z.array(z.object({ url: z.string(), description: z.string().trim().max(300) })),
      })
    )
    .min(1),
});

function prompt(pages: readonly LlmsTxtPage[]): string {
  const lang = clean(pages[0]?.htmlLang) ?? 'el de los títulos';
  return `Redacta el llms.txt (https://llmstxt.org) de este sitio web para que un asistente de IA entienda qué ofrece y a quién.
Escribe en el idioma del sitio (${lang}).
- title: nombre del sitio o del negocio.
- summary: una o dos frases sobre qué hace el sitio.
- sections: agrupa las páginas en secciones con títulos cortos; para cada página, una descripción breve (máximo 20 palabras).
Usa solo las URLs de la lista, exactamente como aparecen. Omite páginas legales, de error o de login.

Páginas (URL | título | descripción):
${pages.map((page) => `${page.url} | ${clean(page.title) ?? ''} | ${clean(page.description) ?? ''}`).join('\n')}

Responde solo JSON: {"title": "", "summary": "", "sections": [{"title": "", "links": [{"url": "", "description": ""}]}]}`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('llms.txt AI timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * llms.txt de las páginas rastreadas (como mucho 10) redactado por la IA. La respuesta se valida y
 * se descarta cualquier enlace que no sea una URL rastreada, para que la IA no invente páginas. Con
 * error, timeout, JSON no válido o sin enlaces válidos, devuelve el respaldo sin IA.
 */
export async function generateLlmsTxt(
  pages: readonly LlmsTxtPage[],
  model: JsonModel,
  { timeoutMs = LLMS_TXT_AI_TIMEOUT_MS }: { timeoutMs?: number } = {}
): Promise<FreeJobLlmsTxt> {
  const selected = pages.slice(0, FREE_LIMITS.llmsTxtPages);
  const fallback = (): FreeJobLlmsTxt => ({ content: buildFallbackLlmsTxt(selected), mode: 'fallback' });

  try {
    const parsed = responseSchema.safeParse(await withTimeout(model(prompt(selected)), timeoutMs));
    if (!parsed.success) return fallback();

    const byUrl = new Map(selected.map((page) => [urlKey(page.url), page]));
    const used = new Set<string>();
    const { host } = new URL(selected[0].url);
    const sections = parsed.data.sections.map((section) => ({
      title: clean(section.title) ?? host,
      links: section.links.flatMap((link): LlmsLink[] => {
        const page = byUrl.get(urlKey(link.url.trim()));
        if (!page || used.has(page.url)) return [];
        used.add(page.url);
        return [{ title: clean(page.title) ?? page.url, url: page.url, description: clean(link.description) }];
      }),
    }));
    if (used.size === 0) return fallback();

    return {
      content: renderLlmsTxt({ title: clean(parsed.data.title) ?? host, summary: clean(parsed.data.summary), details: [], sections }),
      mode: 'ai',
    };
  } catch (error) {
    console.error('llms.txt AI failed', error instanceof Error ? error.message : String(error));
    return fallback();
  }
}
