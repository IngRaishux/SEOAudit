import { agencyPath } from '@/lib/agencies/paths';
import { blogIndexPath, toolsIndexPath } from '@/lib/content/paths';
import { landingPath } from '@/lib/i18n/language';
import { translations, type Language } from '@/lib/i18n/ui';

export type PublicNavKey = 'tools' | 'plans' | 'agencies' | 'blog';

export interface NavItem {
  key: PublicNavKey;
  href: string;
  label: string;
}

/**
 * Enlaces del menú del sitio público, en orden. Solo se incluye un enlace si su destino existe en
 * el idioma: las secciones nuevas se añaden aquí, no en el header.
 */
export function publicNavItems(lang: Language, { hasPosts, hasTools }: { hasPosts: boolean; hasTools: boolean }): NavItem[] {
  const labels = translations[lang].publicNav;
  const items: NavItem[] = [];
  if (hasTools) items.push({ key: 'tools', href: toolsIndexPath(lang), label: labels.tools });
  items.push(
    { key: 'plans', href: `${landingPath(lang)}#plans`, label: labels.plans },
    { key: 'agencies', href: agencyPath(lang), label: labels.agencies }
  );
  if (hasPosts) items.push({ key: 'blog', href: blogIndexPath(lang), label: labels.blog });
  return items;
}
