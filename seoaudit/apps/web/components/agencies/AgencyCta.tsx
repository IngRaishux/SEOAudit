'use client';

import Link from 'next/link';
import { RiArrowRightLine } from '@remixicon/react';
import { trackEvent, type AgencyCtaPlacement } from '@/lib/analytics/gtag';
import type { AgencyTexts } from './types';

interface AgencyCtaProps {
  texts: AgencyTexts['cta'];
  isAuthenticated: boolean;
  placement: AgencyCtaPlacement;
  className?: string;
}

/** Única acción de la página para agencias: registro o, con sesión, el panel (sin evento). */
export function AgencyCta({ texts, isAuthenticated, placement, className = 'btn-primary landing-cta-primary' }: AgencyCtaProps) {
  return (
    <Link
      href={isAuthenticated ? '/dashboard' : '/register'}
      onClick={isAuthenticated ? undefined : () => trackEvent('agency_cta_click', { placement })}
      className={`btn ${className}`}
    >
      {isAuthenticated ? texts.user : texts.guest}
      <RiArrowRightLine className="size-5" aria-hidden="true" />
    </Link>
  );
}
