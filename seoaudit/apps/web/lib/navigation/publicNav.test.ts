import { describe, expect, it } from 'vitest';
import { publicNavItems } from './publicNav';

describe('publicNavItems', () => {
  it('"Herramientas" y "Planes" apuntan a sus secciones de la landing del idioma', () => {
    expect(publicNavItems('es', { hasPosts: false })).toEqual([
      { key: 'tools', href: '/#free-tools', label: 'Herramientas' },
      { key: 'plans', href: '/#plans', label: 'Planes' },
    ]);
    expect(publicNavItems('en', { hasPosts: false })).toEqual([
      { key: 'tools', href: '/en#free-tools', label: 'Tools' },
      { key: 'plans', href: '/en#plans', label: 'Plans' },
    ]);
  });

  it('"Blog" solo aparece si hay artículos publicados', () => {
    expect(publicNavItems('es', { hasPosts: true }).find((item) => item.key === 'blog')?.href).toBe('/blog');
    expect(publicNavItems('en', { hasPosts: true }).find((item) => item.key === 'blog')?.href).toBe('/en/blog');
    expect(publicNavItems('es', { hasPosts: false }).some((item) => item.key === 'blog')).toBe(false);
  });
});
