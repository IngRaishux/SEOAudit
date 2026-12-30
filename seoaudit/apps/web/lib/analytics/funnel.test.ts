import { describe, expect, it } from 'vitest';
import { createFirstUseTracker, createLimitTracker, reportableAnalysisError } from './funnel';

describe('reportableAnalysisError', () => {
  it.each(['INVALID_URL', 'DISABLED', 'QUOTA_EXCEEDED', 'LOCKED'] as const)('no reporta %s', (code) =>
    expect(reportableAnalysisError(code)).toBeNull()
  );

  it.each(['NO_SITEMAP', 'CRAWL_FAILED', 'TURNSTILE_FAILED', 'SERVER_ERROR'] as const)('reporta %s', (code) =>
    expect(reportableAnalysisError(code)).toBe(code)
  );
});

describe('createLimitTracker', () => {
  it('avisa una sola vez por herramienta', () => {
    const reach = createLimitTracker();
    expect(reach('crawl')).toBe(true);
    expect(reach('crawl')).toBe(false);
    expect(reach('suggestions')).toBe(true);
    expect(reach('suggestions')).toBe(false);
    expect(reach('crawl')).toBe(false);
  });

  it('cada tracker lleva su propia cuenta', () => {
    const first = createLimitTracker();
    const second = createLimitTracker();
    expect(first('crawl')).toBe(true);
    expect(second('crawl')).toBe(true);
  });
});

describe('límite del generador de llms.txt', () => {
  it('se cuenta aparte de los del analizador', () => {
    const reach = createLimitTracker();
    expect(reach('crawl')).toBe(true);
    expect(reach('llms_txt')).toBe(true);
    expect(reach('llms_txt')).toBe(false);
  });
});

describe('createFirstUseTracker', () => {
  it('avisa una sola vez por herramienta del navegador, por muchos cambios que haya', () => {
    const use = createFirstUseTracker();
    expect(use('serp_simulator')).toBe(true);
    expect(use('serp_simulator')).toBe(false);
    expect(use('serp_simulator')).toBe(false);
    expect(use('robots_txt')).toBe(true);
    expect(use('character_counter')).toBe(true);
  });
});
