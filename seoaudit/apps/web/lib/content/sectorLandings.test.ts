import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isSupportedType, rulesFor } from '@/lib/geo/rules';
import { SERP_LIMITS } from '@/lib/seo/serpLimits';

// Pares es/en de las landings de sector y el tipo de su ejemplo de JSON-LD
const LANDINGS = [
  { es: 'seo-para-hoteles', en: 'seo-for-hotels', type: 'Hotel' },
  { es: 'seo-para-clinicas-y-consultorios', en: 'seo-for-clinics', type: 'MedicalClinic' },
  { es: 'seo-para-restaurantes', en: 'seo-for-restaurants', type: 'Restaurant' },
  { es: 'seo-para-tiendas-en-linea', en: 'seo-for-online-stores', type: 'OnlineStore' },
] as const;

const PAGES = LANDINGS.flatMap(({ es, en, type }) => [
  { lang: 'es' as const, slug: es, translation: en, type },
  { lang: 'en' as const, slug: en, translation: es, type },
]);

// El layout añade " · SEObab" al title
const TITLE_SUFFIX = ' · SEObab'.length;

const read = (lang: string, slug: string) =>
  readFileSync(path.resolve(__dirname, `../../content/paginas/${lang}/${slug}.mdx`), 'utf8');

const field = (source: string, name: string) =>
  source.match(new RegExp(`^${name}: (['"]?)(.*)\\1$`, 'm'))?.[2];

const jsonBlocks = (source: string) => [...source.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => m[1]);

const H2 = {
  es: ['Problemas típicos', 'Qué detecta SEObab', 'Ejemplo de JSON-LD', 'Preguntas frecuentes', 'Audita tu sitio'],
  en: ['Common SEO problems', 'What SEObab checks', 'JSON-LD example', 'Frequently asked questions', 'Audit your site'],
};

describe.each(PAGES)('landing de sector $lang/$slug', ({ lang, slug, translation, type }) => {
  const source = read(lang, slug);

  it('declara su traducción y su navTitle', () => {
    expect(field(source, 'translation')).toBe(translation);
    expect(field(source, 'navTitle')).toBeTruthy();
  });

  it('title y description caben en el resultado de Google', () => {
    const { titleMin, titleMax, descMin, descMax } = SERP_LIMITS.desktop;
    const title = field(source, 'title')!.length + TITLE_SUFFIX;
    const description = field(source, 'description')!.length;
    expect(title).toBeGreaterThanOrEqual(titleMin);
    expect(title).toBeLessThanOrEqual(titleMax);
    expect(description).toBeGreaterThanOrEqual(descMin);
    expect(description).toBeLessThanOrEqual(descMax);
  });

  it('sigue la estructura en orden y termina con el analizador', () => {
    const headings = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    const positions = H2[lang].map((prefix) => headings.findIndex((h) => h.startsWith(prefix)));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(source.trimEnd().endsWith('<Analizador />')).toBe(true);
  });

  it('su JSON-LD de ejemplo es válido y solo usa propiedades de las reglas del tipo', () => {
    const blocks = jsonBlocks(source);
    expect(blocks).toHaveLength(1);
    const node = JSON.parse(blocks[0]) as Record<string, unknown>;
    expect(node['@context']).toBe('https://schema.org');
    expect(node['@type']).toBe(type);
    expect(isSupportedType(String(node['@type']))).toBe(true);

    const rules = rulesFor(type)!;
    const allowed = new Set(['@context', '@type', ...rules.req, ...rules.rec, ...rules.extra]);
    expect(Object.keys(node).filter((key) => !allowed.has(key))).toEqual([]);
    expect(rules.req.filter((key) => !(key in node))).toEqual([]);
  });

  it('no promete revisar el schema de producto', () => {
    expect(source).not.toMatch(/"@type": "(Product|Offer)"/);
  });
});
