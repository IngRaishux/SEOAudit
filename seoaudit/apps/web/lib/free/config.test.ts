import { describe, expect, it } from 'vitest';
import { FREE_LIMITS, freeToolsEnabled, llmsTxtGlobalLimit } from './config';

describe('freeToolsEnabled', () => {
  it('solo se activa con "true"', () => {
    expect(freeToolsEnabled({ FREE_TOOLS_ENABLED: 'true' })).toBe(true);
  });

  it.each([undefined, '', 'false', 'TRUE', '1', 'yes'])('%j la deja desactivada', (value) => {
    expect(freeToolsEnabled({ FREE_TOOLS_ENABLED: value })).toBe(false);
  });

  it('límites de 20 páginas de rastreo, 20 sugerencias, 3 reportes y 2 llms.txt de 10 páginas', () => {
    expect(FREE_LIMITS).toEqual({ crawlPages: 20, suggestions: 20, reports: 3, llmsTxt: 2, llmsTxtPages: 10 });
  });
});

describe('llmsTxtGlobalLimit', () => {
  it('vale 100 sin la variable', () => {
    expect(llmsTxtGlobalLimit({})).toBe(100);
  });

  it('usa FREE_LLMS_TXT_DAILY_LIMIT si es un entero positivo', () => {
    expect(llmsTxtGlobalLimit({ FREE_LLMS_TXT_DAILY_LIMIT: '25' })).toBe(25);
    expect(llmsTxtGlobalLimit({ FREE_LLMS_TXT_DAILY_LIMIT: ' 5 ' })).toBe(5);
  });

  it.each(['', '0', '-3', '2.5', 'diez', '1e3'])('ignora %j', (value) => {
    expect(llmsTxtGlobalLimit({ FREE_LLMS_TXT_DAILY_LIMIT: value })).toBe(100);
  });
});
