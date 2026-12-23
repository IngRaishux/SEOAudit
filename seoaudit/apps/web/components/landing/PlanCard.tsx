import type { ReactNode } from 'react';
import { RiCheckLine, RiCloseLine } from '@remixicon/react';
import { PLAN_FEATURES, type Plan, type PlanFeature } from '@/lib/landing/plans';
import { fill } from './fill';
import type { HomeTexts } from './types';

function featureText(texts: HomeTexts['plans'], plan: Plan, feature: PlanFeature): string {
  const value = plan.features[feature];
  if (typeof value === 'number') return fill(texts.freePages, { count: value });
  return value === 'tbc' ? `${texts.features[feature]}: ${texts.valueTbc}` : texts.features[feature];
}

/** Tarjeta de un plan, compartida por la landing y la página para agencias. `action` es su botón. */
export function PlanCard({ plan, texts: t, action }: { plan: Plan; texts: HomeTexts['plans']; action: ReactNode }) {
  return (
    <article
      className={`card bg-base-100 border ${plan.highlighted ? 'border-primary border-2 shadow-lg' : 'border-base-300 shadow-sm'}`}
    >
      <div className="card-body gap-4">
        <div>
          <h3 className="card-title text-2xl text-base-content flex-wrap">
            {t.items[plan.id].name}
            {plan.highlighted && <span className="badge badge-primary">{t.popular}</span>}
          </h3>
          <p className="mt-1 text-base-content/70">{t.items[plan.id].audience}</p>
        </div>
        <p className={`font-bold text-base-content ${plan.price === 'free' ? 'text-3xl' : 'text-xl leading-9'}`}>
          {plan.price === 'free' ? t.priceFree : t.priceTbc}
        </p>
        <ul className="space-y-2 flex-1">
          {PLAN_FEATURES.map((feature) => {
            const excluded = plan.features[feature] === 'excluded';
            const Icon = excluded ? RiCloseLine : RiCheckLine;
            return (
              <li key={feature} className={`flex items-start gap-2 ${excluded ? 'text-base-content/60' : 'text-base-content'}`}>
                <Icon className={`size-5 shrink-0 mt-0.5 ${excluded ? '' : 'text-success'}`} aria-hidden="true" />
                <span>
                  {excluded && <span className="sr-only">{t.excluded} </span>}
                  {featureText(t, plan, feature)}
                </span>
              </li>
            );
          })}
        </ul>
        {action}
      </div>
    </article>
  );
}
