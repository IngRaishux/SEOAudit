import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SERPPreview } from '@/components/SERPPreview';
import { LanguageContext } from '@/lib/i18n/LanguageProvider';
import type { Language } from '@/lib/i18n/ui';
import { SERP_LIMITS } from './serpLimits';

function render(title: string, lang: Language = 'es'): string {
  const preview = createElement(SERPPreview, { title, description: 'Descripción de ejemplo', url: 'https://ejemplo.com/' });
  return renderToStaticMarkup(createElement(LanguageContext.Provider, { value: lang }, preview));
}

/** Clases del título de ejemplo en escritorio y en móvil: es lo único con `cursor-pointer`. */
function titleClasses(html: string): string[][] {
  return [...html.matchAll(/<p class="([^"]*cursor-pointer[^"]*)"/g)].map((match) => match[1].split(/\s+/));
}

describe('SERPPreview', () => {
  it.each([
    ['demasiado largo', 'x'.repeat(91)],
    ['demasiado corto', 'x'.repeat(5)],
    ['vacío', ''],
  ])('título %s: color de error sin el azul, que lo taparía', (_, title) => {
    const titles = titleClasses(render(title));
    expect(titles).toHaveLength(2);
    for (const classes of titles) {
      expect(classes).toContain('text-error');
      expect(classes).not.toContain('text-primary');
    }
  });

  it('título con la longitud ideal: azul', () => {
    const [desktop] = titleClasses(render('x'.repeat(SERP_LIMITS.desktop.titleIdeal)));
    expect(desktop).toContain('text-primary');
    expect(desktop).not.toContain('text-error');
  });

  it('no aporta encabezados a la página', () => {
    expect(render('Título de ejemplo')).not.toMatch(/<h[1-6][\s>]/);
  });

  it.each([
    ['es', 'Vista previa SERP'],
    ['en', 'SERP Preview'],
  ] as const)('en %s la tarjeta es un grupo con el nombre "%s"', (lang, name) => {
    const html = render('Título de ejemplo', lang);
    const group = html.match(/<div[^>]*role="group"[^>]*>/)?.[0];
    const labelId = group?.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(labelId).toBeTruthy();
    expect(html).toContain(`<p id="${labelId}"`);
    expect(html.split(`<p id="${labelId}"`)[1]).toMatch(new RegExp(`^[^>]*>${name}</p>`));
  });
});
