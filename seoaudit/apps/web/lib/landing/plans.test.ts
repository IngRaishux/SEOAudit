import { describe, expect, it } from 'vitest';
import { FREE_LIMITS } from '@/lib/free/config';
import { translations } from '@/lib/i18n/ui';
import { PLANS, planHref } from './plans';

describe('planes de la landing', () => {
  it('son Gratis, Pro y Agencia, y solo Pro está destacado', () => {
    expect(PLANS.map((plan) => plan.id)).toEqual(['free', 'pro', 'agency']);
    expect(PLANS.filter((plan) => plan.highlighted).map((plan) => plan.id)).toEqual(['pro']);
  });

  it('ningún plan de pago tiene precio ni límites numéricos', () => {
    for (const plan of PLANS.filter(({ id }) => id !== 'free')) {
      expect(plan.price).toBe('tbc');
      expect(Object.values(plan.features).some((value) => typeof value === 'number')).toBe(false);
    }
    expect(translations.es.home.plans.priceTbc).toBe('[precio a confirmar]');
    expect(translations.en.home.plans.priceTbc).toBe('[price to be confirmed]');
  });

  it('el plan Gratis refleja los límites reales', () => {
    expect(PLANS[0]).toMatchObject({ price: 'free', features: { pages: FREE_LIMITS.crawlPages } });
  });
});

describe('planHref', () => {
  it('sin sesión, Gratis lleva al analizador, Pro al registro y Agencia a su página en el idioma', () => {
    const guest = { isAuthenticated: false, analyzerEnabled: true, lang: 'es' } as const;
    expect(PLANS.map(({ id }) => planHref(id, guest))).toEqual(['#free-tools', '/register', '/agencias']);
    expect(planHref('agency', { ...guest, lang: 'en' })).toBe('/en/agencies');
    expect(planHref('free', { ...guest, analyzerEnabled: false })).toBe('/register');
  });

  it('con sesión, todos llevan al panel', () => {
    const user = { isAuthenticated: true, analyzerEnabled: true, lang: 'es' } as const;
    expect(PLANS.map(({ id }) => planHref(id, user))).toEqual(['/dashboard', '/dashboard', '/dashboard']);
  });
});
