import { describe, expect, it } from 'vitest';
import { publicNavItems } from './publicNav';

const WITH_TOOLS = { hasPosts: false, hasTools: true };

describe('publicNavItems', () => {
  it('"Herramientas" apunta al índice de herramientas, "Planes" a la landing y "Para agencias" a su página', () => {
    expect(publicNavItems('es', WITH_TOOLS)).toEqual([
      { key: 'tools', href: '/herramientas', label: 'Herramientas' },
      { key: 'plans', href: '/#plans', label: 'Planes' },
      { key: 'agencies', href: '/agencias', label: 'Para agencias' },
    ]);
    expect(publicNavItems('en', WITH_TOOLS)).toEqual([
      { key: 'tools', href: '/en/tools', label: 'Tools' },
      { key: 'plans', href: '/en#plans', label: 'Plans' },
      { key: 'agencies', href: '/en/agencies', label: 'For agencies' },
    ]);
  });

  it('sin herramientas publicadas en el idioma, no muestra "Herramientas"', () => {
    expect(publicNavItems('en', { hasPosts: false, hasTools: false }).some((item) => item.key === 'tools')).toBe(false);
  });

  it('con artículos, el orden es Herramientas, Planes, Para agencias y Blog', () => {
    expect(publicNavItems('es', { hasPosts: true, hasTools: true }).map((item) => item.key)).toEqual(['tools', 'plans', 'agencies', 'blog']);
  });

  it('"Blog" solo aparece si hay artículos publicados', () => {
    expect(publicNavItems('es', { hasPosts: true, hasTools: true }).find((item) => item.key === 'blog')?.href).toBe('/blog');
    expect(publicNavItems('en', { hasPosts: true, hasTools: true }).find((item) => item.key === 'blog')?.href).toBe('/en/blog');
    expect(publicNavItems('es', WITH_TOOLS).some((item) => item.key === 'blog')).toBe(false);
  });
});
