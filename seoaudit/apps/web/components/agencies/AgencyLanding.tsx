import { getServerSession } from 'next-auth/next';
import type { Session } from 'next-auth';
import { Footer } from '@/components/landing/Footer';
import { LanguageSync } from '@/components/landing/LanguageSync';
import { handler } from '@/lib/auth/auth';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { AgencyFaq } from './AgencyFaq';
import { AgencyFeatures } from './AgencyFeatures';
import { AgencyFinalCta } from './AgencyFinalCta';
import { AgencyGeoPitch } from './AgencyGeoPitch';
import { AgencyHero } from './AgencyHero';
import { AgencyPlan } from './AgencyPlan';
import { AgencyProblems } from './AgencyProblems';
import { SavingsCalculator } from './SavingsCalculator';
import { SectionHeading } from './SectionHeading';

/** Página para agencias, renderizada en el servidor; `/agencias` y `/en/agencies` solo cambian `lang`. */
export async function AgencyLanding({ lang }: { lang: Language }) {
  const session = (await getServerSession(handler)) as Session | null;
  const isAuthenticated = Boolean(session?.user);
  const { agencies: texts, home } = getServerTranslations(lang);

  return (
    <>
      <LanguageSync lang={lang} />
      <main className="bg-base-100">
        <AgencyHero lang={lang} isAuthenticated={isAuthenticated} />
        <AgencyProblems texts={texts.problems} />
        <AgencyFeatures lang={lang} />
        <AgencyGeoPitch texts={texts.geoPitch} lang={lang} />
        <section className="px-4 py-20 bg-base-200">
          <div className="max-w-5xl mx-auto">
            <SectionHeading title={texts.calculator.title} subtitle={texts.calculator.subtitle} />
            <SavingsCalculator texts={texts.calculator} lang={lang} />
          </div>
        </section>
        <AgencyPlan lang={lang} isAuthenticated={isAuthenticated} />
        <AgencyFaq lang={lang} />
        <AgencyFinalCta texts={texts} isAuthenticated={isAuthenticated} />
      </main>
      <Footer texts={home} lang={lang} />
    </>
  );
}
