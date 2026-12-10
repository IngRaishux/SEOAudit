import { describe, expect, it } from 'vitest';
import { slugFromUrl } from '@/lib/dynamoSuggestion';
import type { HreflangAlternate } from '@/lib/hreflang/review';
import { buildAlternateLanguages, finalizeSuggestion, parseAiProposal } from './finalize';
import { promptPageContext } from './prompt';

const alt = (hreflang: string, href: string): HreflangAlternate => ({ hreflang, href, source: 'html' });

describe('slugFromUrl', () => {
  it('no añade barra final si la URL no la lleva', () => {
    expect(slugFromUrl('https://seobab.com/auditoria-seo-gratis')).toBe('/auditoria-seo-gratis');
  });

  it('conserva la barra final si la URL la lleva', () => {
    expect(slugFromUrl('https://a.com/servicios/')).toBe('/servicios/');
  });

  it('incluye el prefijo de idioma', () => {
    expect(slugFromUrl('https://a.com/en/free-seo-audit')).toBe('/en/free-seo-audit');
    expect(slugFromUrl('https://a.com/es-MX/hoteles/cancun/')).toBe('/es-MX/hoteles/cancun/');
  });

  it('usa el último segmento sin prefijo de idioma', () => {
    expect(slugFromUrl('https://a.com/blog/mi-articulo')).toBe('/mi-articulo');
  });

  it('la portada es /home/', () => {
    expect(slugFromUrl('https://a.com/')).toBe('/home/');
    expect(slugFromUrl('https://a.com')).toBe('/home/');
  });

  it('ignora query y hash', () => {
    expect(slugFromUrl('https://a.com/precios?ref=x#planes')).toBe('/precios');
  });
});

describe('parseAiProposal', () => {
  it('limpia textos y normaliza keywords', () => {
    expect(
      parseAiProposal({
        title: '  Auditoría SEO  gratis ',
        description: 'Revisa tu sitio.',
        keywords: ['Auditoría SEO', 'auditoría seo', ' SEO técnico ', '', 3],
      })
    ).toEqual({ title: 'Auditoría SEO gratis', description: 'Revisa tu sitio.', keywords: ['auditoría seo', 'seo técnico'] });
  });

  it('acepta la forma DynamoDB', () => {
    expect(parseAiProposal({ title: { S: 'T' }, description: { S: 'D' }, keywords: { SS: ['k'] } })).toEqual({
      title: 'T',
      description: 'D',
      keywords: ['k'],
    });
  });

  it('limita a 5 keywords', () => {
    expect(parseAiProposal({ title: 'T', description: 'D', keywords: ['a', 'b', 'c', 'd', 'e', 'f'] })?.keywords).toHaveLength(5);
  });

  it('null sin title o description', () => {
    expect(parseAiProposal({ title: 'T' })).toBeNull();
    expect(parseAiProposal({ title: ' ', description: 'D' })).toBeNull();
    expect(parseAiProposal(null)).toBeNull();
  });
});

describe('buildAlternateLanguages', () => {
  const url = 'https://a.com/precios';

  it('sin hreflang ni idioma: solo x-default, sin inventar versiones', () => {
    expect(buildAlternateLanguages({ url }).M).toEqual({
      'en-US': { S: '' },
      'es-MX': { S: '' },
      'x-default': { S: url },
    });
  });

  it('con idioma conocido la página se declara a sí misma', () => {
    expect(buildAlternateLanguages({ url, htmlLang: 'es' }).M['es-MX']).toEqual({ S: url });
    expect(buildAlternateLanguages({ url, htmlLang: 'en-GB' }).M['en-US']).toEqual({ S: url });
    expect(buildAlternateLanguages({ url, htmlLang: 'es' }).M['en-US']).toEqual({ S: '' });
  });

  it('el hreflang declarado prevalece', () => {
    const result = buildAlternateLanguages({
      url,
      htmlLang: 'es',
      alternates: [alt('es', url), alt('en', 'https://a.com/en/pricing'), alt('x-default', url)],
    }).M;
    expect(result).toEqual({
      'en-US': { S: 'https://a.com/en/pricing' },
      'es-MX': { S: url },
      'x-default': { S: url },
    });
  });
});

describe('finalizeSuggestion', () => {
  it('slug y canonical salen de la URL rastreada, no de la IA', () => {
    const suggestion = finalizeSuggestion(
      { title: 'T', description: 'D', keywords: ['k'] },
      { url: 'https://seobab.com/auditoria-seo-gratis', htmlLang: 'es' }
    );
    expect(suggestion.slug.S).toBe('/auditoria-seo-gratis');
    expect(suggestion.canonicalUrl.S).toBe('https://seobab.com/auditoria-seo-gratis');
    expect(suggestion.alternateLanguages.M['en-US'].S).toBe('');
    expect(suggestion.account.S).toBe('');
  });
});

describe('promptPageContext', () => {
  it('recorta encabezados y marca datos ausentes', () => {
    const context = promptPageContext({
      url: 'https://a.com',
      title: null,
      description: null,
      headings: [' Uno ', '', ...Array.from({ length: 20 }, (_, i) => `H${i}`)],
    });
    expect(context.tituloActual).toBe('(sin título)');
    expect(context.idioma).toBe('(desconocido)');
    expect(context.encabezados[0]).toBe('Uno');
    expect(context.encabezados).toHaveLength(12);
  });
});
