import { describe, expect, it } from 'vitest';
import { languageSwitcherTarget } from './languageSwitcher';

describe('languageSwitcherTarget', () => {
  it.each([
    ['/', 'es'],
    ['/en', 'en'],
    ['/en/', 'en'],
  ])('%s enlaza las dos landings', (path, current) => {
    expect(languageSwitcherTarget(path)).toEqual({ current, paths: { es: '/', en: '/en' } });
  });

  it.each([
    ['/agencias', 'es'],
    ['/agencias/', 'es'],
    ['/en/agencies', 'en'],
    ['/en/agencies/', 'en'],
  ])('%s enlaza las dos páginas de agencias', (path, current) => {
    expect(languageSwitcherTarget(path)).toEqual({ current, paths: { es: '/agencias', en: '/en/agencies' } });
  });

  it.each(['/dashboard', '/login', '/blog', '/en/blog', '/agencias-seo', '/en/agencies/x', '/agencies'])(
    '%s no tiene selector',
    (path) => {
      expect(languageSwitcherTarget(path)).toBeNull();
    }
  );
});
