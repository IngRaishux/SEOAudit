import { describe, expect, it } from 'vitest';
import { PREVIEW_MAX_LINES, buildGeoPreview } from './geoPreview';

const pages = Array.from({ length: 20 }, (_, i) => ({
  url: `https://ejemplo.com/p${i}`,
  title: i === 0 ? 'Hotel\n Brisas' : `Página ${i}`,
  description: `Descripción ${i}`,
}));

describe('buildGeoPreview', () => {
  it('recorta los dos extractos a 12 líneas y nombra la primera página', () => {
    const preview = buildGeoPreview(pages)!;
    for (const text of [preview.llmsTxt, preview.jsonLd]) {
      expect(text.split('\n').length).toBeLessThanOrEqual(PREVIEW_MAX_LINES);
      expect(text).toContain('Hotel Brisas');
    }
    expect(PREVIEW_MAX_LINES).toBe(12);
    expect(preview.llmsTxt).not.toContain('/p19');
    expect(preview.jsonLd).toContain('"WebSite"');
  });

  it.each([1, 2, 5, 6])('nunca entrega el documento completo de un sitio de %i páginas', (count) => {
    const preview = buildGeoPreview(pages.slice(0, count))!;
    expect(preview.llmsTxt).not.toContain(`/p${count - 1})`);
    expect(() => JSON.parse(preview.jsonLd)).toThrow();
  });

  it('sin title usa el dominio y acorta las líneas largas', () => {
    const preview = buildGeoPreview([{ url: 'https://ejemplo.com/', title: null, description: 'x'.repeat(5000) }])!;
    expect(preview.llmsTxt).toContain('# ejemplo.com');
    expect(preview.llmsTxt.length).toBeLessThan(1000);
  });

  it('sin páginas no hay vista previa', () => {
    expect(buildGeoPreview([])).toBeNull();
  });
});
