import { describe, expect, it } from 'vitest';
import { publicNavItems } from './publicNav';

describe('publicNavItems', () => {
  it('"Herramientas" y "Planes" apuntan a la landing del idioma y "Para agencias" a su página', () => {
    expect(publicNavItems('es', { hasPosts: false })).toEqual([
      { key: 'tools', href: '/#free-tools', label: 'Herramientas' },
      { key: 'plans', href: '/#plans', label: 'Planes' },
      { key: 'agencies', href: '/agencias', label: 'Para agencias' },
    ]);
    expect(publicNavItems('en', { hasPosts: false })).toEqual([
      { key: 'tools', href: '/en#free-tools', label: 'Tools' },
      { key: 'plans', href: '/en#plans', label: 'Plans' },
      { key: 'agencies', href: '/en/agencies', label: 'For agencies' },
    ]);
  });

  it('con artículos, el orden es Herramientas, Planes, Para agencias y Blog', () => {
    expect(publicNavItems('es', { hasPosts: true }).map((item) => item.key)).toEqual(['tools', 'plans', 'agencies', 'blog']);
  });

  it('"Blog" solo aparece si hay artículos publicados', () => {
    expect(publicNavItems('es', { hasPosts: true }).find((item) => item.key === 'blog')?.href).toBe('/blog');
    expect(publicNavItems('en', { hasPosts: true }).find((item) => item.key === 'blog')?.href).toBe('/en/blog');
    expect(publicNavItems('es', { hasPosts: false }).some((item) => item.key === 'blog')).toBe(false);
  });
});
