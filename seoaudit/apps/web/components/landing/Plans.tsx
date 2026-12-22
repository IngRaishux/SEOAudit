import Link from 'next/link';
import { RiCheckLine, RiCloseLine } from '@remixicon/react';
import { PLANS, PLAN_FEATURES, planHref, type Plan, type PlanFeature } from '@/lib/landing/plans';
import { fill } from './fill';
import type { HomeTexts, SectionProps } from './types';

interface PlansProps extends SectionProps {
  isAuthenticated: boolean;
  analyzerEnabled: boolean;
}

function featureText(texts: HomeTexts['plans'], plan: Plan, feature: PlanFeature): string {
  const value = plan.features[feature];
  if (typeof value === 'number') return fill(texts.freePages, { count: value });
  return value === 'tbc' ? `${texts.features[feature]}: ${texts.valueTbc}` : texts.features[feature];
}

/** Planes con precios de plantilla: todavía no hay cobros, y el aviso bajo las tarjetas lo aclara. */
export function Plans({ texts, isAuthenticated, analyzerEnabled }: PlansProps) {
  const t = texts.plans;

  return (
    <section id="plans" aria-labelledby="plans-title" className="px-4 py-20 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <div data-motion="reveal" className="text-center max-w-2xl mx-auto mb-12">
          <h2 id="plans-title" className="text-3xl md:text-4xl font-bold text-base-content">
            {t.title}
          </h2>
          <p className="mt-3 text-lg text-base-content/70">{t.subtitle}</p>
        </div>

        <div data-motion="stagger" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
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
                <Link
                  href={planHref(plan.id, { isAuthenticated, analyzerEnabled })}
                  className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-outline'}`}
                >
                  {isAuthenticated ? t.dashboard : t.items[plan.id].cta}
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-base-content/70">{t.launchNote}</p>
      </div>
    </section>
  );
}
