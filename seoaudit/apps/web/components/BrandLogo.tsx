import { BRAND_NAME } from '@/lib/brand';

type BrandLogoProps = {
  className?: string;
  iconClassName?: string;
  /** Oculta el texto por debajo de `sm` y deja solo el icono. */
  compact?: boolean;
};

/**
 * Logo de la marca: cangrejo en píxel (public/brand/seobab-logo.svg) + nombre.
 * Al cambiar el SVG cambian la cabecera y el pie a la vez.
 */
export function BrandLogo({ className = '', iconClassName = 'size-7', compact = false }: BrandLogoProps) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático del propio sitio */}
      <img src="/brand/seobab-logo.svg" alt="" aria-hidden="true" className={`shrink-0 ${iconClassName}`} />
      <span className={compact ? 'hidden sm:inline' : undefined}>{BRAND_NAME}</span>
    </span>
  );
}
