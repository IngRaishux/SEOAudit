import type { ComponentPropsWithoutRef } from 'react';
import Link from 'next/link';
import { FreeAnalyzerBlock } from '@/components/landing/FreeAnalyzerBlock';
import { FREE_LIMITS } from '@/lib/free/config';
import type { Language } from '@/lib/i18n/ui';
import { ContactFormBlock } from './ContactFormBlock';
import { ResponsibleParty } from './ResponsibleParty';

/**
 * Componentes con los que se renderiza el MDX. Los elementos HTML llevan los estilos del tema
 * (sin plugin de tipografía) y `<Analizador />` incrusta el análisis gratuito en el idioma del
 * contenido. Un MDX solo puede usar los componentes declarados aquí.
 */
export function mdxComponents(lang: Language) {
  return {
    h2: (props: ComponentPropsWithoutRef<'h2'>) => (
      <h2 className="mt-12 mb-4 text-2xl md:text-3xl font-bold text-base-content scroll-mt-20" {...props} />
    ),
    h3: (props: ComponentPropsWithoutRef<'h3'>) => (
      <h3 className="mt-8 mb-3 text-xl font-semibold text-base-content scroll-mt-20" {...props} />
    ),
    p: (props: ComponentPropsWithoutRef<'p'>) => <p className="my-4 leading-relaxed text-base-content/80" {...props} />,
    ul: (props: ComponentPropsWithoutRef<'ul'>) => <ul className="my-4 ml-6 list-disc space-y-2 text-base-content/80" {...props} />,
    ol: (props: ComponentPropsWithoutRef<'ol'>) => <ol className="my-4 ml-6 list-decimal space-y-2 text-base-content/80" {...props} />,
    li: (props: ComponentPropsWithoutRef<'li'>) => <li className="pl-1 leading-relaxed" {...props} />,
    strong: (props: ComponentPropsWithoutRef<'strong'>) => <strong className="font-semibold text-base-content" {...props} />,
    blockquote: (props: ComponentPropsWithoutRef<'blockquote'>) => (
      <blockquote className="my-6 border-l-4 border-primary pl-4 italic text-base-content/70" {...props} />
    ),
    table: (props: ComponentPropsWithoutRef<'table'>) => (
      <div className="my-6 overflow-x-auto rounded-box border border-base-300">
        <table className="table" {...props} />
      </div>
    ),
    th: (props: ComponentPropsWithoutRef<'th'>) => <th className="bg-base-200 text-base-content" {...props} />,
    // Un bloque sin lenguaje llega sin `language-*` y su code toma el estilo de línea: el pre lo neutraliza
    pre: (props: ComponentPropsWithoutRef<'pre'>) => (
      <pre
        className="not-prose my-6 max-w-full overflow-x-auto rounded-box bg-base-200 p-4 font-mono text-sm leading-relaxed text-base-content [&>code]:rounded-none [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[1em]"
        {...props}
      />
    ),
    // El code de un bloque con `language-*` hereda los estilos del pre; el de línea lleva fondo propio
    code: ({ className, ...props }: ComponentPropsWithoutRef<'code'>) =>
      className?.startsWith('language-') ? (
        <code className={className} {...props} />
      ) : (
        <code className="rounded bg-base-200 px-1.5 py-0.5 font-mono text-[0.9em] text-base-content break-words" {...props} />
      ),
    a: ({ href = '', ...props }: ComponentPropsWithoutRef<'a'>) =>
      href.startsWith('/') || href.startsWith('#') ? (
        <Link href={href} className="link link-primary" {...props} />
      ) : href.startsWith('mailto:') ? (
        <a href={href} className="link link-primary" {...props} />
      ) : (
        <a href={href} className="link link-primary" target="_blank" rel="noopener noreferrer" {...props} />
      ),
    // El cupo sale de la configuración del modo gratuito: el texto nunca se desincroniza
    CupoRastreo: () => <>{FREE_LIMITS.crawlPages}</>,
    CupoSugerencias: () => <>{FREE_LIMITS.suggestions}</>,
    Responsable: () => <ResponsibleParty lang={lang} />,
    FormularioContacto: () => <ContactFormBlock lang={lang} />,
    Analizador: () => (
      <div className="not-prose my-10">
        <FreeAnalyzerBlock lang={lang} id="auditar" source="content" />
      </div>
    ),
  };
}
