import { turnstileSiteKey } from '@/lib/free/config';

/** Correo público de contacto, el mismo que citan las páginas legales. */
export const CONTACT_ADDRESS = 'contactus@seobab.com';

/** Mensajes por visitante al día; un envío fallido no cuenta. */
export const CONTACT_LIMIT = 3;

type Env = Record<string, string | undefined>;

/** El formulario necesita la verificación anti-robots y el envío de correo: sin ellos solo queda el correo. */
export function contactFormEnabled(env: Env = process.env): boolean {
  return Boolean(turnstileSiteKey(env) && env.TURNSTILE_SECRET_KEY && env.SMTP_HOST);
}

/** Buzón que recibe los mensajes. */
export function contactInbox(env: Env = process.env): string {
  return env.CONTACT_EMAIL || CONTACT_ADDRESS;
}
