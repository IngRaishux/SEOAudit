import Link from 'next/link';
import { PLANS, planHref } from '@/lib/landing/plans';
import { PlanCard } from './PlanCard';
import type { SectionProps } from './types';

interface PlansProps extends SectionProps {
  isAuthenticated: boolean;
  analyzerEnabled: boolean;
}

/** Planes con precios de plantilla: todavía no hay cobros, y el aviso bajo las tarjetas lo aclara. */
export function Plans({ texts, lang, isAuthenticated, analyzerEnabled }: PlansProps) {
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
            <PlanCard
              key={plan.id}
              plan={plan}
              texts={t}
              action={
                <Link
                  href={planHref(plan.id, { isAuthenticated, analyzerEnabled, lang })}
                  className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-outline'}`}
                >
                  {isAuthenticated ? t.dashboard : t.items[plan.id].cta}
                </Link>
              }
            />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-base-content/70">{t.launchNote}</p>
      </div>
    </section>
  );
}
