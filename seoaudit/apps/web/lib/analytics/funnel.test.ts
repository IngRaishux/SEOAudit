import { describe, expect, it } from 'vitest';
import { createLimitTracker, reportableAnalysisError } from './funnel';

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
