import Image from 'next/image';
import { CtaButtons } from './CtaButtons';
import type { SectionProps } from './types';

export function FinalCta({ texts, isAuthenticated }: SectionProps & { isAuthenticated: boolean }) {
  return (
    <section className="px-4 py-20">
      <div data-motion="reveal" className="group relative max-w-4xl mx-auto card bg-primary text-primary-content shadow-xl">
        {/* Mismo cangrejo que en el hero: inclinado delante de la tarjeta, se endereza al pasar el cursor */}
        <Image
          src="/brand/seobab-logo.svg"
          width={192}
          height={192}
          unoptimized
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-6 z-10 hidden size-48 -rotate-12 drop-shadow-[0_0_30px_rgba(255,255,255,0.6)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none sm:block"
        />
        <div className="card-body items-center text-center py-12 gap-4">
          <h2 className="text-3xl md:text-4xl font-bold">{texts.finalCta.title}</h2>
          <p className="text-lg opacity-80 mb-2">{texts.finalCta.subtitle}</p>
          <CtaButtons texts={texts.hero} isAuthenticated={isAuthenticated} onPrimary />
        </div>
      </div>
    </section>
  );
}
