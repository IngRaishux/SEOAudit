import Link from 'next/link';
import { RiArrowRightLine } from '@remixicon/react';
import type { HomeTexts } from './types';

interface CtaButtonsProps {
  texts: HomeTexts['hero'];
  isAuthenticated: boolean;
  /** En fondos de color primario los botones necesitan contraste propio. */
  onPrimary?: boolean;
}

/**
 * Botones del hero y de la llamada final cuando no hay formulario de URL: con sesión, "Ir al
 * rastreador" y "Ver panel"; sin sesión (herramientas gratuitas apagadas), solo "Empezar gratis".
 * "Iniciar sesión" vive en el menú.
 */
export function CtaButtons({ texts, isAuthenticated, onPrimary = false }: CtaButtonsProps) {
  const primary = isAuthenticated
    ? { href: '/crawler', label: texts.ctaPrimaryUser }
    : { href: '/register', label: texts.ctaPrimaryGuest };

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <Link href={primary.href} className={`btn btn-lg ${onPrimary ? 'btn-neutral landing-cta-neutral' : 'btn-primary landing-cta-primary'}`}>
        {primary.label}
        <RiArrowRightLine className="size-5" aria-hidden="true" />
      </Link>
      {isAuthenticated && (
        <Link
          href="/dashboard"
          className={`btn btn-lg ${onPrimary ? 'btn-ghost border-current landing-cta-ghost' : 'btn-outline landing-cta-outline'}`}
        >
          {texts.ctaSecondaryUser}
        </Link>
      )}
    </div>
  );
}
