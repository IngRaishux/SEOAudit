import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ModelUnavailableError } from '@/lib/ai/models';
import { checkLlmsTxt, validateLlmsTxtFormat } from '@/lib/geo/llmsTxt';
import { validateProfile } from '@/lib/geo/profile';
import { localizeApiMessage } from './apiMessages';
import { clientLanguage } from './clientLanguage';
import { translations } from './ui';

const SPANISH = translations.es.apiMessages;
const ENGLISH = translations.en.apiMessages;
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([name]) => name).sort();

/** Un mensaje es conocido si cambia al pasar a uno de los dos idiomas. */
const isKnown = (message: string) =>
  localizeApiMessage(message, 'es') !== message || localizeApiMessage(message, 'en') !== message;

function routeFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    // Herramientas internas, sin interfaz
    if (entry.isDirectory()) return ['admin', 'migrations'].includes(entry.name) ? [] : routeFiles(file);
    return entry.name === 'route.ts' ? [file] : [];
  });
}

describe('localizeApiMessage', () => {
  it('español e inglés tienen las mismas claves y marcadores', () => {
    expect(Object.keys(ENGLISH)).toEqual(Object.keys(SPANISH));
    for (const key of Object.keys(SPANISH) as (keyof typeof SPANISH)[]) {
      expect(placeholders(ENGLISH[key]), key).toEqual(placeholders(SPANISH[key]));
    }
  });

  it('traduce en los dos sentidos y conserva el idioma original', () => {
    expect(localizeApiMessage('Internal server error', 'es')).toBe('Error interno del servidor');
    expect(localizeApiMessage('Internal server error', 'en')).toBe('Internal server error');
    expect(localizeApiMessage('Tu rol no permite esta acción', 'en')).toBe('Your role does not allow this action');
    expect(localizeApiMessage('Tu rol no permite esta acción', 'es')).toBe('Tu rol no permite esta acción');
  });

  it('conserva los valores de los marcadores', () => {
    expect(localizeApiMessage('El modelo no respondió en 240 segundos. Intenta de nuevo más tarde.', 'en')).toBe(
      'The model did not respond within 240 seconds. Try again later.'
    );
  });

  it('un mensaje desconocido se devuelve igual', () => {
    expect(localizeApiMessage('Algo inesperado: 42', 'en')).toBe('Algo inesperado: 42');
  });

  it('conoce todos los errores escritos en las rutas de la API', () => {
    const messages = routeFiles(path.resolve(__dirname, '../../app/api')).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/\berror: (['"`])(.+?)\1/g)].map((match) =>
        match[2].replace(/\$\{[^}]*\}/g, 'x')
      )
    );
    expect(messages.length).toBeGreaterThan(30);
    expect([...new Set(messages)].filter((message) => !isKnown(message))).toEqual([]);
  });

  it('conoce los avisos de llms.txt, del perfil y del modelo', () => {
    const items = Array.from({ length: 12 }, () => '- sin link').join('\n');
    const format = validateLlmsTxtFormat(`texto\n# Uno\n# Dos\n## Sección\n${items}`);
    const entity = { key: 'a', kind: 'internal', type: 'Hotel', id: 'https://a.com/#h', parentKey: 'z' };
    const profile = validateProfile({ defaultLanguage: 'es', businessKind: 'hotel', entities: [entity, entity] });
    const messages = [
      ...checkLlmsTxt(null, []).problems,
      ...format.problems,
      ...format.warnings,
      ...(profile.ok ? [] : profile.errors),
      new ModelUnavailableError('quota').message,
      new ModelUnavailableError('overloaded').message,
    ];
    expect(messages.length).toBeGreaterThan(8);
    expect(messages.filter((message) => localizeApiMessage(message, 'en') === message)).toEqual([]);
    expect(localizeApiMessage(format.warnings[0], 'en')).toMatch(/^12 list items .* and 2 more\)$/);
  });
});

describe('clientLanguage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['<html lang> gana sobre la cookie, que otra pestaña puede cambiar', 'a=1; language=en', 'es', 'es'],
    ['sin <html lang> usa la cookie', 'a=1; language=en', '', 'en'],
    ['sin ninguno usa español', 'language=fr', '', 'es'],
  ])('%s', (_case, cookie, lang, expected) => {
    vi.stubGlobal('document', { cookie, documentElement: { lang } });
    expect(clientLanguage()).toBe(expected);
  });
});
