'use client';

import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// clearProps: al terminar se quitan los estilos en línea. Un transform residual crea un contexto de
// apilamiento por elemento y, en los pasos de daisyUI, la línea de un paso tapaba el número del anterior.
// El hero no lo usa: su visibility en línea es lo que anula la ocultación del CSS.
const REVEAL = {
  y: 32,
  autoAlpha: 0,
  duration: 0.7,
  ease: 'power2.out',
  clearProps: 'transform,opacity,visibility',
} as const;
// Una sola vez: al subir y volver a bajar no se repite, y lo que ya quedó atrás (salto a #faq) se muestra al momento
const onEnter = (trigger: Element) => ({ trigger, start: 'top 85%', once: true });

/**
 * Anima la landing a partir de los atributos data-motion del HTML del servidor: las secciones siguen
 * siendo Server Components. Usa gsap.from, así que el estado final es el del HTML y, si algo no corre,
 * el contenido queda visible. Con movimiento reducido no se crea ninguna animación.
 */
export function LandingMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // El CSS oculta el hero mientras espera esta timeline (ver globals.css)
        const hero = q('[data-motion="hero"]');
        // opacity y no autoAlpha: con visibility hidden el campo de URL no podría recibir el foco ni el
        // texto durante la entrada. El visibility en línea es lo que anula la ocultación del CSS
        if (hero.length) {
          gsap.set(hero, { visibility: 'visible' });
          gsap.from(hero, { y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08 });
        }

        q('[data-motion="reveal"]').forEach((el) => gsap.from(el, { ...REVEAL, scrollTrigger: onEnter(el) }));
        q('[data-motion="stagger"]').forEach((el) =>
          gsap.from(el.children, { ...REVEAL, stagger: 0.1, scrollTrigger: onEnter(el) }),
        );
      });

      // Las fuentes web cambian alturas: se recalculan los puntos de disparo cuando terminan de cargar
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope },
  );

  return (
    <div ref={scope} className="contents">
      {children}
    </div>
  );
}
