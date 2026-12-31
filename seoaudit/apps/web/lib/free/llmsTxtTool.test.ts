import { describe, expect, it, vi } from 'vitest';
import { buildFallbackLlmsTxt, generateLlmsTxt, type LlmsTxtPage } from './llmsTxtTool';

const PAGES: LlmsTxtPage[] = [
  { url: 'https://ejemplo.com/', title: 'Ejemplo · Pan artesanal', description: 'Panadería en Puebla.', htmlLang: 'es-MX' },
  { url: 'https://ejemplo.com/menu', title: 'Menú', description: 'Panes y pasteles.' },
  { url: 'https://ejemplo.com/contacto', title: 'Contacto', description: null },
];

const valid = {
  title: 'Ejemplo',
  summary: 'Panadería artesanal en Puebla.',
  sections: [
    {
      title: 'Productos',
      links: [
        { url: 'https://ejemplo.com/menu', description: 'Lista de panes y pasteles.' },
        { url: 'https://ejemplo.com', description: 'Portada.' },
      ],
    },
  ],
};

describe('generateLlmsTxt', () => {
  it('con una respuesta válida, renderiza el llms.txt de la IA', async () => {
    const model = vi.fn().mockResolvedValue(valid);
    const result = await generateLlmsTxt(PAGES, model);
    expect(result.mode).toBe('ai');
    expect(result.content).toBe(
      '# Ejemplo\n\n> Panadería artesanal en Puebla.\n\n## Productos\n\n' +
        '- [Menú](https://ejemplo.com/menu): Lista de panes y pasteles.\n' +
        '- [Ejemplo · Pan artesanal](https://ejemplo.com/): Portada.\n'
    );
  });

  it('solo envía la URL, el título y la descripción de cada página, y el idioma de la portada', async () => {
    const model = vi.fn().mockResolvedValue(valid);
    await generateLlmsTxt(PAGES, model);
    const sent = model.mock.calls[0][0] as string;
    expect(sent).toContain('https://ejemplo.com/menu | Menú | Panes y pasteles.');
    expect(sent).toContain('es-MX');
  });

  it('descarta un enlace con una URL inventada', async () => {
    const invented = {
      ...valid,
      sections: [{ title: 'Productos', links: [...valid.sections[0].links, { url: 'https://ejemplo.com/precios', description: 'Inventada' }] }],
    };
    const result = await generateLlmsTxt(PAGES, vi.fn().mockResolvedValue(invented));
    expect(result.mode).toBe('ai');
    expect(result.content).not.toContain('/precios');
    expect(result.content).not.toContain('Inventada');
  });

  it('los saltos de línea en los títulos no añaden encabezados ni líneas', async () => {
    const injected = {
      ...valid,
      title: 'Ejemplo\n\n# Otro sitio',
      sections: [{ ...valid.sections[0], title: 'Productos\r\n## Falsa\n- [x](https://otro.com)' }],
    };
    const result = await generateLlmsTxt(PAGES, vi.fn().mockResolvedValue(injected));
    expect(result.mode).toBe('ai');
    expect(result.content.split('\n').filter((line) => /^(#|- )/.test(line))).toEqual([
      '# Ejemplo # Otro sitio',
      '## Productos ## Falsa - [x](https://otro.com)',
      '- [Menú](https://ejemplo.com/menu): Lista de panes y pasteles.',
      '- [Ejemplo · Pan artesanal](https://ejemplo.com/): Portada.',
    ]);
  });

  it('si el modelo falla, devuelve el respaldo sin IA', async () => {
    const result = await generateLlmsTxt(PAGES, vi.fn().mockRejectedValue(new Error('503')));
    expect(result).toEqual({ content: buildFallbackLlmsTxt(PAGES), mode: 'fallback' });
  });

  it('con JSON no válido, sin enlaces válidos o sin respuesta a tiempo, también devuelve el respaldo', async () => {
    expect((await generateLlmsTxt(PAGES, vi.fn().mockResolvedValue({ sections: 'x' }))).mode).toBe('fallback');
    const onlyInvented = { ...valid, sections: [{ title: 'X', links: [{ url: 'https://otro.com/', description: 'x' }] }] };
    expect((await generateLlmsTxt(PAGES, vi.fn().mockResolvedValue(onlyInvented))).mode).toBe('fallback');
    const never = vi.fn(() => new Promise(() => undefined));
    expect((await generateLlmsTxt(PAGES, never, { timeoutMs: 10 })).mode).toBe('fallback');
  });

  it('como mucho manda 10 páginas a la IA', async () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ url: `https://ejemplo.com/p${i}`, title: `P${i}`, description: null }));
    const model = vi.fn().mockResolvedValue(valid);
    await generateLlmsTxt(many, model);
    const sent = model.mock.calls[0][0] as string;
    expect(sent).toContain('/p9 ');
    expect(sent).not.toContain('/p10 ');
  });
});

describe('buildFallbackLlmsTxt', () => {
  it('usa el título y la descripción de la portada y un enlace por página, completo', () => {
    expect(buildFallbackLlmsTxt(PAGES)).toBe(
      '# Ejemplo · Pan artesanal\n\n> Panadería en Puebla.\n\n## ejemplo.com\n\n' +
        '- [Ejemplo · Pan artesanal](https://ejemplo.com/): Panadería en Puebla.\n' +
        '- [Menú](https://ejemplo.com/menu): Panes y pasteles.\n' +
        '- [Contacto](https://ejemplo.com/contacto)\n'
    );
  });
});
