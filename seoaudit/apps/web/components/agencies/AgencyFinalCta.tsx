import { AgencyCta } from './AgencyCta';
import type { AgencyTexts } from './types';

export function AgencyFinalCta({ texts, isAuthenticated }: { texts: AgencyTexts; isAuthenticated: boolean }) {
  return (
    <section className="px-4 py-20">
      <div className="max-w-4xl mx-auto card bg-primary text-primary-content shadow-xl">
        <div className="card-body items-center text-center py-12 gap-4">
          <h2 className="text-3xl md:text-4xl font-bold">{texts.finalCta.title}</h2>
          <p className="text-lg opacity-80 mb-2">{texts.finalCta.subtitle}</p>
          <AgencyCta
            texts={texts.cta}
            isAuthenticated={isAuthenticated}
            placement="final"
            className="btn-lg btn-neutral landing-cta-neutral"
          />
        </div>
      </div>
    </section>
  );
}
