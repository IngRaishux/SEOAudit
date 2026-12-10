import { slugFromUrl } from '@/lib/dynamoSuggestion';
import type { SEOSuggestion } from '@/lib/generateSEOSuggestions';
import { alternatesToForm } from '@/lib/hreflang/form';
import type { HreflangAlternate } from '@/lib/hreflang/review';

/**
 * Lo que propone la IA: solo textos. Slug, canonical e idiomas alternos salen de datos del
 * rastreo, porque el modelo los inventaba (barra final en URLs que no la usan, versiones /en/
 * que no existen).
 */
export interface AiMetaProposal {
  title: string;
  description: string;
  keywords: string[];
}

/** Datos reales de la página rastreada con los que se completa la sugerencia. */
export interface CrawledPageFacts {
  url: string;
  htmlLang?: string | null;
  alternates?: HreflangAlternate[];
}

const MAX_KEYWORDS = 5;

/** Valida y limpia la respuesta del modelo; null si le faltan title o description. */
export function parseAiProposal(value: unknown): AiMetaProposal | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const text = (field: unknown) => (typeof field === 'string' ? field.trim().replace(/\s+/g, ' ') : '');
  // Acepta también la forma DynamoDB ({ "S": "..." }) por si el modelo la repite
  const unwrap = (field: unknown) =>
    field && typeof field === 'object' && 'S' in field ? (field as { S: unknown }).S : field;
  const list = (field: unknown): unknown[] => {
    const unwrapped = field && typeof field === 'object' && 'SS' in field ? (field as { SS: unknown }).SS : field;
    return Array.isArray(unwrapped) ? unwrapped : [];
  };

  const title = text(unwrap(raw.title));
  const description = text(unwrap(raw.description));
  if (!title || !description) return null;

  const keywords = [
    ...new Set(
      list(raw.keywords)
        .map((k) => text(k).toLowerCase())
        .filter(Boolean)
    ),
  ].slice(0, MAX_KEYWORDS);

  return { title, description, keywords };
}

/** Clave del formulario para el idioma de la página (`es`, `es-ES` -> `es-MX`); null si no se sabe. */
function ownLanguageKey(htmlLang: string | null | undefined): 'es-MX' | 'en-US' | null {
  const language = htmlLang?.trim().toLowerCase().split('-')[0];
  if (language === 'es') return 'es-MX';
  if (language === 'en') return 'en-US';
  return null;
}

/**
 * Idiomas alternos sin inventar URLs: la página se declara a sí misma en su idioma (si se conoce)
 * y como x-default; el otro idioma queda vacío salvo que la página declare esa versión en su
 * hreflang, que siempre prevalece.
 */
export function buildAlternateLanguages(page: CrawledPageFacts): SEOSuggestion['alternateLanguages'] {
  const languages: Record<string, string> = { 'en-US': '', 'es-MX': '', 'x-default': page.url };
  const own = ownLanguageKey(page.htmlLang);
  if (own) languages[own] = page.url;
  Object.assign(languages, alternatesToForm(page.alternates));

  return {
    M: {
      'en-US': { S: languages['en-US'] },
      'es-MX': { S: languages['es-MX'] },
      'x-default': { S: languages['x-default'] },
    },
  };
}

/** Sugerencia completa en formato DynamoDB: textos de la IA y el resto, de datos del rastreo. */
export function finalizeSuggestion(proposal: AiMetaProposal, page: CrawledPageFacts): SEOSuggestion {
  return {
    slug: { S: slugFromUrl(page.url) },
    account: { S: '' },
    canonicalUrl: { S: page.url },
    description: { S: proposal.description },
    keywords: { SS: proposal.keywords },
    alternateLanguages: buildAlternateLanguages(page),
    title: { S: proposal.title },
  };
}
