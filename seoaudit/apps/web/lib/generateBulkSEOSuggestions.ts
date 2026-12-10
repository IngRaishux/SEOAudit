import { FinishReason, GoogleGenAI } from '@google/genai';
import type { PageData, SEOSuggestion } from './generateSEOSuggestions';
import { finalizeSuggestion, parseAiProposal } from './suggestions/finalize';
import { PROPOSAL_RULES, PROPOSAL_SHAPE, promptPageContext } from './suggestions/prompt';
import { withModelFallback } from './ai/models';

// Una respuesta grande (cientos de páginas) puede tardar varios minutos en generarse
export const GENERATION_TIMEOUT_MS = Number(process.env.GENERATION_TIMEOUT_MS) || 10 * 60 * 1000;

// Sin 'use server': solo debe invocarse desde la ruta autenticada de generate-all,
// no exponerse como Server Action pública

export interface BulkPageData extends PageData {
  pageId: string;
}

export interface BulkSEOSuggestionResult {
  pageId: string;
  url: string;
  suggestion: SEOSuggestion;
}

/**
 * Genera sugerencias SEO para todas las páginas en una sola llamada al modelo,
 * aprovechando la ventana de contexto en vez de hacer N llamadas.
 */
export async function generateBulkSEOSuggestions(
  pages: BulkPageData[],
  accountName?: string
): Promise<BulkSEOSuggestionResult[]> {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY environment variable is not set');
  }

  if (pages.length === 0) {
    return [];
  }

  const genAI = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

  const pagesForPrompt = pages.map(promptPageContext);

  const prompt = `Eres un experto en SEO. Analiza las siguientes ${pages.length} páginas de un mismo sitio y propone meta tags optimizados para CADA UNA.

Cuenta: ${accountName || 'default'}

Páginas:
${JSON.stringify(pagesForPrompt, null, 2)}

Genera ÚNICAMENTE un array JSON válido (sin markdown, sin explicaciones, sin texto adicional) con exactamente ${pages.length} elementos, EN EL MISMO ORDEN que la lista de páginas de entrada. Cada elemento debe tener esta forma exacta:
${PROPOSAL_SHAPE}

Requisitos (aplican a cada elemento):
${PROPOSAL_RULES}
- Los títulos y descripciones no deben repetirse entre páginas
- Devuelve el array completo, uno por cada página de entrada, sin omitir ninguna`;

  let result;
  try {
    // Un timeout no pasa al modelo de respaldo: repetir una espera tan larga excede la función
    result = await withModelFallback((model) =>
      genAI.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          abortSignal: AbortSignal.timeout(GENERATION_TIMEOUT_MS),
        },
      })
    );
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw new Error(
        `El modelo no respondió en ${Math.round(GENERATION_TIMEOUT_MS / 1000)} segundos. Intenta de nuevo más tarde.`
      );
    }
    throw error;
  }

  if (result.candidates?.[0]?.finishReason === FinishReason.MAX_TOKENS) {
    throw new Error(
      `El sitio tiene demasiadas páginas (${pages.length}) para generarlas en una sola llamada: la respuesta del modelo superó su límite de salida y quedó incompleta.`
    );
  }

  const responseText = result.text;

  if (!responseText) {
    throw new Error('No response text from model');
  }

  let parsed: unknown;
  try {
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (error) {
    console.error('Error parsing bulk SEO suggestions:', error);
    throw new Error('Failed to parse bulk SEO suggestions');
  }

  if (!Array.isArray(parsed) || parsed.length !== pages.length) {
    throw new Error(
      `Expected ${pages.length} suggestions, got ${Array.isArray(parsed) ? parsed.length : 'invalid response'}`
    );
  }

  // El prompt exige el mismo orden que la entrada; se empareja por posición
  return pages.map((page, index) => {
    const proposal = parseAiProposal(parsed[index]);
    if (!proposal) {
      throw new Error(`Missing or invalid suggestion for page: ${page.url}`);
    }
    return {
      pageId: page.pageId,
      url: page.url,
      suggestion: finalizeSuggestion(proposal, page),
    };
  });
}
