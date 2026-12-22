import { HERO_ANCHOR, HERO_INPUT_ID } from '@/lib/landing/analyzeHandoff';

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Desplaza hasta el hero y enfoca su campo de URL. Devuelve false si esta página no tiene hero. */
export function focusHeroInput(): boolean {
  const section = document.getElementById(HERO_ANCHOR);
  const input = document.getElementById(HERO_INPUT_ID);
  if (!section || !input) return false;
  section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  input.focus({ preventScroll: true });
  return true;
}

/**
 * Clic en un enlace a `#hero-analyzer`: en la landing desplaza y enfoca sin navegar; en otras páginas
 * deja que el enlace lleve a la landing, y el formulario del hero hace el foco al montar.
 */
export function onHeroLinkClick(event: { preventDefault: () => void }) {
  if (focusHeroInput()) event.preventDefault();
}
