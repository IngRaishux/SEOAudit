import { describe, expect, it } from 'vitest';
import { entry } from '@/lib/content/fixtures';
import { languageSwitcherTarget } from './languageSwitcher';
import { toolLanguagePairs } from './toolLanguagePairs';

const TOOLS = [
  entry('tool', 'es', 'generador-robots-txt', { tool: 'robots-txt', translation: 'robots-txt-generator' }),
  entry('tool', 'en', 'robots-txt-generator', { tool: 'robots-txt', translation: 'generador-robots-txt' }),
  entry('tool', 'es', 'simulador-serp', { tool: 'serp-simulator' }),
];
const PAIRS = toolLanguagePairs(TOOLS);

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

  it.each([
    ['/herramientas', 'es', { es: '/herramientas', en: '/en/tools' }],
    ['/en/tools/', 'en', { es: '/herramientas', en: '/en/tools' }],
    ['/herramientas/generador-robots-txt', 'es', { es: '/herramientas/generador-robots-txt', en: '/en/tools/robots-txt-generator' }],
    ['/en/tools/robots-txt-generator', 'en', { es: '/herramientas/generador-robots-txt', en: '/en/tools/robots-txt-generator' }],
  ])('%s enlaza las dos versiones de la herramienta', (path, current, paths) => {
    expect(languageSwitcherTarget(path, PAIRS)).toEqual({ current, paths });
  });

  it('una herramienta sin traducción no tiene selector', () => {
    expect(languageSwitcherTarget('/herramientas/simulador-serp', PAIRS)).toBeNull();
  });

  it('sin herramientas en inglés, el índice no tiene selector', () => {
    const pairs = toolLanguagePairs(TOOLS.filter((t) => t.lang === 'es'));
    expect(pairs).toEqual([]);
    expect(languageSwitcherTarget('/herramientas', pairs)).toBeNull();
  });
});
