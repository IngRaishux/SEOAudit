'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Velocidad del paseo en px/s: lenta para que acompañe sin distraer del formulario. */
const SPEED = 130;
/** Margen respecto a los bordes del hero. */
const EDGE = 12;
/** Inclinación de base: la del cangrejo de la marca, hacia donde camina. */
const LEAN = 6;

/**
 * Cangrejo decorativo del hero. Con movimiento permitido recorre el hero en zigzag por detrás del
 * contenido: de izquierda a derecha, baja una fila al llegar al borde, vuelve de derecha a izquierda,
 * y al llegar abajo reaparece arriba. Mientras avanza se balancea como si caminara. Sin JS o con
 * movimiento reducido se queda quieto junto al titular (solo en `xl`), como antes.
 */
export function HeroCrab() {
  const walkerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const walker = walkerRef.current;
    const body = bodyRef.current;
    const hero = walker?.parentElement;
    if (!walker || !body || !hero) return;

    const mm = gsap.matchMedia();
    const build = () => {
      mm.revert();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Sale de su sitio estático: desde aquí manda la posición de la timeline
        gsap.set(walker, { display: 'block', left: 0, top: 0, right: 'auto', rotation: 0, opacity: 0 });
        const size = walker.offsetWidth;
        const maxX = hero.clientWidth - size - EDGE;
        const maxY = hero.clientHeight - size - EDGE;
        if (maxX <= EDGE || maxY <= EDGE) return;

        // Filas repartidas en el alto del hero, separadas al menos 1,4 veces el cangrejo
        const rows = Math.max(2, Math.min(6, Math.floor((maxY - EDGE) / (size * 1.4)) + 1));
        const step = (maxY - EDGE) / (rows - 1);
        const walkTime = (maxX - EDGE) / SPEED;

        // Paso: balanceo de lado a lado y un pequeño rebote, sobre la inclinación de la fila
        const sway = gsap.fromTo(
          body,
          { rotation: 12, y: 0 },
          { rotation: -12, y: 0, duration: 0.20, ease: 'sine.inOut', repeat: -1, yoyo: true },
        );

        const tl = gsap.timeline({ repeat: -1 });
        tl.set(walker, { x: EDGE, y: EDGE, rotation: LEAN }).to(walker, { opacity: 1, duration: 0.6 });
        for (let row = 0; row < rows; row += 1) {
          const toRight = row % 2 === 0;
          tl.to(walker, { x: toRight ? maxX : EDGE, duration: walkTime, ease: 'none' });
          if (row < rows - 1) {
            // En el borde baja a la siguiente fila y se inclina hacia el nuevo sentido
            tl.to(walker, { y: EDGE + step * (row + 1), duration: step / SPEED, ease: 'none' }).to(
              walker,
              { rotation: toRight ? -LEAN : LEAN, duration: 0.4, ease: 'power1.inOut' },
              '<',
            );
          }
        }
        tl.to(walker, { opacity: 0, duration: 0.6 });

        // Fuera de la pantalla no se anima nada
        ScrollTrigger.create({
          trigger: hero,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => {
            tl.paused(!isActive);
            sway.paused(!isActive);
          },
        });
      });
    };

    build();
    // Al cambiar el tamaño del hero se recalcula el recorrido
    let lastSize = `${hero.clientWidth}x${hero.clientHeight}`;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      const current = `${hero.clientWidth}x${hero.clientHeight}`;
      if (current === lastSize) return;
      lastSize = current;
      clearTimeout(timer);
      timer = setTimeout(build, 200);
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={walkerRef}
      aria-hidden="true"
      className="pointer-events-none absolute right-[8%] top-20 z-0 hidden size-16 -rotate-12 sm:size-20 xl:block xl:size-32 opacity: 32"
    >
      <div ref={bodyRef} className="size-full">
        <Image src="/brand/seobab-logo.svg" width={128} height={128} unoptimized alt="" className="size-full" />
      </div>
    </div>
  );
}
