/**
 * Límites diarios por visitante de las herramientas gratuitas. `llmsTxt` son los llms.txt que puede
 * generar y `llmsTxtPages`, las páginas que rastrea cada uno (salen del cupo de `crawlPages`).
 */
export const FREE_LIMITS = { crawlPages: 20, suggestions: 20, reports: 3, llmsTxt: 2, llmsTxtPages: 10 } as const;

/** llms.txt diarios entre todos los visitantes, salvo que FREE_LLMS_TXT_DAILY_LIMIT diga otro. */
export const LLMS_TXT_GLOBAL_LIMIT = 100;

/** Límite global de llms.txt: FREE_LLMS_TXT_DAILY_LIMIT si es un entero positivo; si no, el de siempre. */
export function llmsTxtGlobalLimit(env: Record<string, string | undefined> = process.env): number {
  const value = env.FREE_LLMS_TXT_DAILY_LIMIT?.trim();
  if (!value || !/^\d+$/.test(value)) return LLMS_TXT_GLOBAL_LIMIT;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : LLMS_TXT_GLOBAL_LIMIT;
}

/** Solo se activan con FREE_TOOLS_ENABLED=true: cualquier otro valor (o ninguno) las apaga. */
export function freeToolsEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.FREE_TOOLS_ENABLED === 'true';
}

export function turnstileSiteKey(env: Record<string, string | undefined> = process.env): string | null {
  return env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null;
}
