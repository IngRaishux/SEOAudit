import { RiCheckLine } from '@remixicon/react';
import { CodeBlock } from '@/components/landing/CodeBlock';
import { exampleLlmsTxt } from '@/components/landing/examples';
import type { Language } from '@/lib/i18n/ui';
import type { AgencyTexts } from './types';

export function AgencyGeoPitch({ texts, lang }: { texts: AgencyTexts['geoPitch']; lang: Language }) {
  return (
    <section className="px-4 py-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-base-content">{texts.title}</h2>
          <p className="text-lg text-base-content/70">{texts.desc}</p>
          <ul className="space-y-2">
            {texts.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-base-content">
                <RiCheckLine className="size-5 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0">
          <CodeBlock label={texts.codeLabel} code={exampleLlmsTxt(lang)} />
        </div>
      </div>
    </section>
  );
}
