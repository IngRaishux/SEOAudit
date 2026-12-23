import { PlanCard } from '@/components/landing/PlanCard';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { PLANS } from '@/lib/landing/plans';
import { AgencyCta } from './AgencyCta';
import { SectionHeading } from './SectionHeading';

export function AgencyPlan({ lang, isAuthenticated }: { lang: Language; isAuthenticated: boolean }) {
  const { agencies, home } = getServerTranslations(lang);

  return (
    <section className="px-4 py-20">
      <div className="max-w-xl mx-auto">
        <SectionHeading title={agencies.plan.title} subtitle={agencies.plan.subtitle} />
        {PLANS.filter(({ id }) => id === 'agency').map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            texts={home.plans}
            action={<AgencyCta texts={agencies.cta} isAuthenticated={isAuthenticated} placement="plan" />}
          />
        ))}
        <p className="mt-8 text-center text-sm text-base-content/70">{home.plans.launchNote}</p>
      </div>
    </section>
  );
}
