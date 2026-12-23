import Image from 'next/image';
import { LandingActions } from './LandingActions';
import type { SectionProps } from './types';

interface FinalCtaProps extends SectionProps {
  isAuthenticated: boolean;
  analyzerEnabled: boolean;
}

export function FinalCta({ texts, isAuthenticated, analyzerEnabled }: FinalCtaProps) {
  // Misma condición que LandingActions: el texto sobre el campo de URL solo si el campo se muestra
  const showForm = !isAuthenticated && analyzerEnabled;
  return (
    // overflow-x-clip: el cangrejo sobresale de la tarjeta y, sin recorte, ensancharía la página en tableta
    <section className="px-4 py-20 overflow-x-clip">
      <div data-motion="reveal" className="group relative max-w-4xl mx-auto card bg-primary text-primary-content shadow-xl">
        {/* Mismo cangrejo que en el hero: inclinado delante de la tarjeta, se endereza al pasar el cursor.
            Tamaño y altura lo dejan por encima del subtítulo, que ocupa casi todo el ancho en tableta */}
        <Image
          src="/brand/seobab-logo.svg"
          width={192}
          height={192}
          unoptimized
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-6 z-10 hidden size-24 lg:-top-16 lg:size-36 -rotate-12 drop-shadow-[0_0_30px_rgba(255,255,255,0.6)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none sm:block"
        />
        <div className="card-body items-center text-center py-12 gap-4">
          <h2 className="text-3xl md:text-4xl font-bold">{texts.finalCta.title}</h2>
          <p className="text-lg opacity-80 mb-2">{showForm ? texts.finalCta.subtitleAnalyzer : texts.finalCta.subtitle}</p>
          <LandingActions
            texts={texts}
            isAuthenticated={isAuthenticated}
            analyzerEnabled={analyzerEnabled}
            id="final-site-url"
            source="final"
            onPrimary
          />
        </div>
      </div>
    </section>
  );
}
