import { fill } from '@/components/landing/fill';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';

/**
 * Preguntas frecuentes de la página para agencias con los roles ya sustituidos. La usan tanto
 * `AgencyFaq` como el JSON-LD, así el texto de `FAQPage` no puede divergir del visible.
 */
export function agencyFaqItems(lang: Language): { q: string; a: string }[] {
  const { agencies, team } = getServerTranslations(lang);
  const roles = { editor: team.roles.editor, viewer: team.roles.viewer };
  return agencies.faq.items.map((item) => ({ q: item.q, a: fill(item.a, roles) }));
}
