import { contactFormEnabled } from '@/lib/contact/config';
import { turnstileSiteKey } from '@/lib/free/config';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { ContactForm } from './ContactForm';

/** `<FormularioContacto />` en MDX: sin Turnstile o sin SMTP no se muestra y la página conserva el correo. */
export function ContactFormBlock({ lang }: { lang: Language }) {
  const siteKey = turnstileSiteKey();
  if (!siteKey || !contactFormEnabled()) return null;
  return <ContactForm texts={getServerTranslations(lang).contactForm} lang={lang} siteKey={siteKey} />;
}
