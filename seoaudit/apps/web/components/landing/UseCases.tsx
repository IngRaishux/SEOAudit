import type { ReactNode } from 'react';
import { RiCheckLine } from '@remixicon/react';
import { SERPPreview } from '@/components/SERPPreview';
import { CodeBlock } from './CodeBlock';
import { EXAMPLE_URL, LANDING_EXAMPLES, exampleJsonLd, exampleLlmsTxt } from './examples';
import { OrgsMockup } from './OrgsMockup';
import type { SectionProps } from './types';

function CaseText({ title, desc, points }: { title: string; desc: string; points: readonly string[] }) {
  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-base-content">{title}</h3>
      <p className="text-base-content/70">{desc}</p>
      <ul className="space-y-2">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2 text-base-content">
            <RiCheckLine className="size-5 shrink-0 text-success" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Pestañas con radio: funcionan sin JavaScript y todo el contenido queda en el HTML
function Tab({ label, checked, children }: { label: string; checked?: boolean; children: ReactNode }) {
  return (
    <>
      <input
        type="radio"
        name="landing-use-cases"
        role="tab"
        className="tab whitespace-nowrap"
        aria-label={label}
        defaultChecked={checked}
      />
      <div role="tabpanel" className="tab-content bg-base-100 border-base-300 rounded-box p-4 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">{children}</div>
      </div>
    </>
  );
}

export function UseCases({ texts, lang }: SectionProps) {
  const { title, subtitle, tabs, seo, geo, agencies } = texts.useCases;
  const example = LANDING_EXAMPLES[lang];

  return (
    <section id="use-cases" className="px-4 py-20 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <div data-motion="reveal" className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-base-content">{title}</h2>
          <p className="mt-3 text-lg text-base-content/70">{subtitle}</p>
        </div>

        {/* Se anima el bloque entero, nunca los paneles: ocultaría uno al cambiar de pestaña */}
        <div data-motion="reveal" role="tablist" className="tabs tabs-lifted tabs-sm sm:tabs-lg">
          <Tab label={tabs.seo} checked>
            <div className="space-y-6">
              <CaseText title={seo.title} desc={seo.desc} points={seo.points} />
              {/* Comparación del title antes y después de aplicar la sugerencia */}
              <div className="space-y-3">
                <div className="rounded-box border border-error/40 bg-error/10 p-4">
                  <span className="badge badge-error mb-2">{seo.before}</span>
                  <p className="font-medium text-base-content line-through decoration-error/60">
                    {example.titleBefore}
                  </p>
                </div>
                <div className="rounded-box border border-success/40 bg-success/10 p-4">
                  <span className="badge badge-success mb-2">{seo.after}</span>
                  <p className="font-medium text-base-content break-words">{example.serp.title}</p>
                </div>
              </div>
            </div>
            <div className="min-w-0">
              <SERPPreview title={example.serp.title} description={example.serp.description} url={EXAMPLE_URL} />
            </div>
          </Tab>

          <Tab label={tabs.geo}>
            <CaseText title={geo.title} desc={geo.desc} points={geo.points} />
            <div className="min-w-0 space-y-4">
              <CodeBlock label={geo.jsonLdLabel} code={exampleJsonLd(lang)} />
              <CodeBlock label={geo.llmsLabel} code={exampleLlmsTxt(lang)} />
            </div>
          </Tab>

          <Tab label={tabs.agencies}>
            <CaseText title={agencies.title} desc={agencies.desc} points={agencies.points} />
            <OrgsMockup
              title={agencies.windowTitle}
              sitesLabel={agencies.sitesLabel}
              organizations={example.organizations}
            />
          </Tab>
        </div>
      </div>
    </section>
  );
}
