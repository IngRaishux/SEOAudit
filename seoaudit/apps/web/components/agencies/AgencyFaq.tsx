import { fill } from '@/components/landing/fill';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { SectionHeading } from './SectionHeading';

// <details> pliega sin JavaScript y deja las respuestas en el HTML
export function AgencyFaq({ lang }: { lang: Language }) {
  const { agencies, team } = getServerTranslations(lang);

  return (
    <section className="px-4 py-20 bg-base-200">
      <div className="max-w-3xl mx-auto">
        <SectionHeading title={agencies.faq.title} />
        <div className="space-y-3">
          {agencies.faq.items.map((item) => (
            <details key={item.q} className="collapse collapse-arrow bg-base-100 border border-base-300">
              <summary className="collapse-title text-lg font-medium text-base-content">{item.q}</summary>
              <div className="collapse-content">
                <p className="text-base-content/70">{fill(item.a, { editor: team.roles.editor, viewer: team.roles.viewer })}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
