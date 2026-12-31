import { describe, expect, it } from 'vitest';
import { translations } from './ui';

describe('textos de la lista de organizaciones (organizationsList)', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(Object.keys(translations.en.organizationsList).sort()).toEqual(Object.keys(translations.es.organizationsList).sort());
  });

  it('ningún texto está vacío ni se quedó sin traducir', () => {
    for (const [key, text] of Object.entries(translations.es.organizationsList)) {
      const english = translations.en.organizationsList[key as keyof typeof translations.en.organizationsList];
      expect(text.trim()).not.toBe('');
      expect(english.trim()).not.toBe('');
      expect(text).not.toBe(english);
    }
  });
});
