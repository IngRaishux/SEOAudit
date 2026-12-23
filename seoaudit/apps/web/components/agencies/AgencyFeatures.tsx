import {
  RiBuilding2Line,
  RiFileDownloadLine,
  RiRobot2Line,
  RiSparklingLine,
  RiTeamLine,
  type RemixiconComponentType,
} from '@remixicon/react';
import { fill } from '@/components/landing/fill';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { SectionHeading } from './SectionHeading';
import type { AgencyTexts } from './types';

const FEATURES: { key: keyof AgencyTexts['features']['items']; Icon: RemixiconComponentType }[] = [
  { key: 'orgs', Icon: RiBuilding2Line },
  { key: 'roles', Icon: RiTeamLine },
  { key: 'bulk', Icon: RiSparklingLine },
  { key: 'export', Icon: RiFileDownloadLine },
  { key: 'geo', Icon: RiRobot2Line },
];

export function AgencyFeatures({ lang }: { lang: Language }) {
  const { agencies, team } = getServerTranslations(lang);
  const { title, subtitle, items } = agencies.features;
  // Los nombres de rol salen de la aplicación, para que coincidan con los del formulario de invitación
  const roles = new Intl.ListFormat(lang, { type: 'conjunction' }).format(Object.values(team.roles));

  return (
    <section className="px-4 py-20 bg-base-200">
      <div className="max-w-6xl mx-auto">
        <SectionHeading title={title} subtitle={subtitle} />
        {/* Flex y no grid: la segunda fila, de dos tarjetas, queda centrada */}
        <div className="flex flex-wrap justify-center gap-6">
          {FEATURES.map(({ key, Icon }) => (
            <article
              key={key}
              className="card w-full md:w-[calc(50%-0.75rem)] lg:w-[calc((100%-3rem)/3)] bg-base-100 border border-base-300 shadow-sm"
            >
              <div className="card-body">
                <span className="flex size-12 items-center justify-center rounded-box bg-primary text-primary-content">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="card-title text-base-content">{items[key].title}</h3>
                <p className="text-base-content/70">{fill(items[key].desc, { roles })}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
