// Núcleo de la generación de sugerencias, SIN 'use server': no se expone como Server Action.
// Solo lo llaman código de servidor que ya comprobó el acceso (la acción generateSEOSuggestions)
// o que aplica su propio control (la ruta gratuita /api/free/suggestions, con cupo y sesión).
import { GoogleGenAI } from '@google/genai';
import { withModelFallback } from './ai/models';
import type { PageData, SEOSuggestion } from './generateSEOSuggestions';
import { finalizeSuggestion, parseAiProposal } from './suggestions/finalize';
import { PROPOSAL_RULES, PROPOSAL_SHAPE, promptPageContext } from './suggestions/prompt';

// Por modelo. Con dos modelos el peor caso (~180 s) cabe en los 300 s de Vercel; un modelo
// saturado puede tardar más de un minuto incluso con un prompt corto
const SUGGESTION_TIMEOUT_MS = 90_000;

export async function requestSuggestion(pageData: PageData): Promise<SEOSuggestion> {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY environment variable is not set');
  }

  const genAI = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

  const prompt = `Eres un experto en SEO. Analiza esta página y propone meta tags optimizados.

Cuenta: ${pageData.accountName || 'default'}
Página:
${JSON.stringify(promptPageContext(pageData), null, 2)}

Genera ÚNICAMENTE un JSON válido (sin markdown, sin explicaciones, sin texto adicional) con esta forma:
${PROPOSAL_SHAPE}

Requisitos:
${PROPOSAL_RULES}`;

  // Si el modelo principal está saturado, sin cuota o lento, se usa el de respaldo
  const result = await withModelFallback(
    (model) =>
      genAI.models.generateContent({
        model,
        contents: prompt,
        config: { abortSignal: AbortSignal.timeout(SUGGESTION_TIMEOUT_MS) },
      }),
    { fallbackOnTimeout: true }
  );
  const responseText = result.text;

  if (!responseText) {
    throw new Error('No response text from model');
  }

  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    const proposal = parseAiProposal(JSON.parse(jsonMatch[0]));
    if (!proposal) {
      throw new Error('Invalid SEO suggestion structure: missing required fields');
    }

    return finalizeSuggestion(proposal, pageData);
  } catch (error) {
    console.error('Error parsing SEO suggestion:', error);
    throw new Error('Failed to parse SEO suggestion');
  }
}
