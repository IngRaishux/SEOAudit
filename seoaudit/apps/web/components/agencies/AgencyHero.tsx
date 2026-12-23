import { LANDING_EXAMPLES } from '@/components/landing/examples';
import { OrgsMockup } from '@/components/landing/OrgsMockup';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { AgencyCta } from './AgencyCta';

export function AgencyHero({ lang, isAuthenticated }: { lang: Language; isAuthenticated: boolean }) {
  const { agencies, home, team } = getServerTranslations(lang);
  const { windowTitle, sitesLabel } = home.useCases.agencies;
  // Los mismos clientes ficticios que en la landing, pero con los roles que existen en la aplicación
  const roles = [team.roles.owner, team.roles.admin, team.roles.editor];
  const organizations = LANDING_EXAMPLES[lang].organizations.map((org, index) => ({ ...org, role: roles[index] ?? org.role }));

  return (
    <section className="bg-gradient-to-b from-base-200 to-base-100 px-4 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        <div className="min-w-0 text-center lg:text-left">
          <span className="badge badge-primary mb-4 py-3">{agencies.hero.badge}</span>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight text-base-content">{agencies.hero.title}</h1>
          <p className="py-6 text-lg text-base-content/70">{agencies.hero.subtitle}</p>
          <AgencyCta
            texts={agencies.cta}
            isAuthenticated={isAuthenticated}
            placement="hero"
            className="btn-lg btn-primary landing-cta-primary"
          />
        </div>
        <OrgsMockup title={windowTitle} sitesLabel={sitesLabel} organizations={organizations} />
      </div>
    </section>
  );
}
