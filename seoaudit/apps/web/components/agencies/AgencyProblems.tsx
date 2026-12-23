import { RiFileTextLine, RiTableLine, RiTranslate2, type RemixiconComponentType } from '@remixicon/react';
import { SectionHeading } from './SectionHeading';
import type { AgencyTexts } from './types';

const PROBLEMS: { key: keyof AgencyTexts['problems']['items']; Icon: RemixiconComponentType }[] = [
  { key: 'spreadsheets', Icon: RiTableLine },
  { key: 'language', Icon: RiTranslate2 },
  { key: 'reports', Icon: RiFileTextLine },
];

export function AgencyProblems({ texts }: { texts: AgencyTexts['problems'] }) {
  return (
    <section className="px-4 py-20">
      <div className="max-w-6xl mx-auto">
        <SectionHeading title={texts.title} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROBLEMS.map(({ key, Icon }) => (
            <article key={key} className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body">
                <Icon className="size-8 text-base-content/60" aria-hidden="true" />
                <h3 className="card-title text-base-content">{texts.items[key].title}</h3>
                <p className="text-base-content/70">{texts.items[key].desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
