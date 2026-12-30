import { geminiJsonModel, type JsonModel } from '@/lib/geo/ai';
import { completeLlmsTxtJob, failFreeJob, releaseLlmsTxtJob } from '@/lib/repositories/freeJobRepository';
import { crawlFreeJob, type FreeCrawlInput } from './jobs';
import { generateLlmsTxt } from './llmsTxtTool';

/**
 * Trabajo del generador de llms.txt: rastrea (como mucho las páginas reservadas, que ya vuelven al
 * cupo si sobran) y pide el archivo a la IA. Si el rastreo falla o se entrega el respaldo sin IA,
 * el visitante recupera su uso del generador.
 */
export async function runLlmsTxtJob(input: FreeCrawlInput, model?: JsonModel): Promise<void> {
  const { jobId, visitor, day } = input;
  const outcome = await crawlFreeJob(input);
  // Sin páginas no hay nada que describir: cuenta como rastreo fallido
  if (!outcome.result || outcome.result.pages.length === 0) {
    await releaseLlmsTxtJob(jobId, visitor, day);
    await failFreeJob(jobId, outcome.result ? 'CRAWL_FAILED' : outcome.errorCode).catch((error) =>
      console.error('llms.txt: could not save failure', jobId, error),
    );
    return;
  }

  let llmsModel = model;
  if (!llmsModel) {
    try {
      llmsModel = geminiJsonModel();
    } catch (error) {
      // Sin clave de la IA: el respaldo sigue sirviendo
      console.error('llms.txt: AI unavailable', error instanceof Error ? error.message : String(error));
      llmsModel = () => Promise.reject(new Error('AI unavailable'));
    }
  }
  const llmsTxt = await generateLlmsTxt(outcome.result.pages, llmsModel);
  if (llmsTxt.mode === 'fallback') await releaseLlmsTxtJob(jobId, visitor, day);
  await completeLlmsTxtJob(jobId, outcome.result, llmsTxt).catch((error) =>
    console.error('llms.txt: could not save result', jobId, error),
  );
}
