import { isValidEmail } from '@/lib/free/email';

export type ContactErrorCode = 'INVALID' | 'FORBIDDEN' | 'UNAVAILABLE' | 'LIMIT' | 'MAIL_FAILED';
export type ContactField = 'name' | 'email' | 'message';

export const NAME_MAX = 100;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 2000;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type ContactParseResult =
  | { status: 'valid'; data: ContactInput }
  | { status: 'invalid'; fields: ContactField[] }
  /** Campo trampa relleno: solo lo hace un robot. */
  | { status: 'trap' };

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Validación del formulario de contacto, la misma en el navegador y en el servidor. */
export function parseContactInput(body: unknown): ContactParseResult {
  const raw = (body !== null && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  if (text(raw.website)) return { status: 'trap' };

  const data: ContactInput = { name: text(raw.name), email: text(raw.email), message: text(raw.message) };
  const fields: ContactField[] = [];
  if (data.name.length < 1 || data.name.length > NAME_MAX) fields.push('name');
  if (!isValidEmail(data.email)) fields.push('email');
  if (data.message.length < MESSAGE_MIN || data.message.length > MESSAGE_MAX) fields.push('message');
  return fields.length > 0 ? { status: 'invalid', fields } : { status: 'valid', data };
}
