import { FREE_LIMITS } from '@/lib/free/config';

export type PlanId = 'free' | 'pro' | 'agency';
/** Fila de la tarjeta: incluida, no incluida, una cifra real o la plantilla "[a confirmar]". */
export type PlanValue = 'included' | 'excluded' | 'tbc' | number;
export type PlanFeature = 'pages' | 'sites' | 'issues' | 'report' | 'suggestions' | 'geo' | 'clients';

export interface Plan {
  id: PlanId;
  highlighted: boolean;
  /** 'tbc' mientras no existan cobros. */
  price: 'free' | 'tbc';
  features: Record<PlanFeature, PlanValue>;
}

export const PLAN_FEATURES: readonly PlanFeature[] = ['pages', 'sites', 'issues', 'report', 'suggestions', 'geo', 'clients'];

export const PLANS: readonly Plan[] = [
  {
    id: 'free',
    highlighted: false,
    price: 'free',
    features: {
      pages: FREE_LIMITS.crawlPages,
      sites: 'excluded',
      issues: 'included',
      report: 'included',
      suggestions: 'excluded',
      geo: 'excluded',
      clients: 'excluded',
    },
  },
  {
    id: 'pro',
    highlighted: true,
    price: 'tbc',
    features: {
      pages: 'tbc',
      sites: 'tbc',
      issues: 'included',
      report: 'included',
      suggestions: 'included',
      geo: 'included',
      clients: 'excluded',
    },
  },
  {
    id: 'agency',
    highlighted: false,
    price: 'tbc',
    features: {
      pages: 'tbc',
      sites: 'tbc',
      issues: 'included',
      report: 'included',
      suggestions: 'included',
      geo: 'included',
      clients: 'included',
    },
  },
];

/** Destino del botón de cada plan: con sesión, el panel; sin ella, el analizador o el registro. */
export function planHref(id: PlanId, { isAuthenticated, analyzerEnabled }: { isAuthenticated: boolean; analyzerEnabled: boolean }): string {
  if (isAuthenticated) return '/dashboard';
  return id === 'free' && analyzerEnabled ? '#free-tools' : '/register';
}
