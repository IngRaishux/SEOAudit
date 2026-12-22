'use client';

import { RiSearchEyeLine, type RemixiconComponentType } from '@remixicon/react';
import { HERO_ANCHOR } from '@/lib/landing/analyzeHandoff';
import { onHeroLinkClick } from './heroAnchor';

interface ActionItem {
  key: string;
  href: string;
  label: string;
  Icon: RemixiconComponentType;
  className: string;
  onClick?: (event: { preventDefault: () => void }) => void;
}

/**
 * Barra fija inferior de la landing por debajo de `sm`. Los elementos salen de un array: otras
 * acciones (p. ej. WhatsApp) se añaden como una entrada más. `Landing` reserva su alto en el `main`.
 */
export function MobileActionBar({ analyzeLabel, label }: { analyzeLabel: string; label: string }) {
  const items: ActionItem[] = [
    {
      key: 'analyze',
      href: `#${HERO_ANCHOR}`,
      label: analyzeLabel,
      Icon: RiSearchEyeLine,
      className: 'bg-primary text-primary-content font-semibold',
      onClick: onHeroLinkClick,
    },
  ];

  return (
    <nav aria-label={label} className="btm-nav btm-nav-sm sm:hidden z-30 border-t border-base-300 bg-base-100">
      {items.map(({ key, href, label: text, Icon, className, onClick }) => (
        <a key={key} href={href} onClick={onClick} className={className}>
          <Icon className="size-5" aria-hidden="true" />
          <span className="btm-nav-label text-sm">{text}</span>
        </a>
      ))}
    </nav>
  );
}
