import { describe, expect, it } from 'vitest';
import { redactEmails } from './redact';

describe('redactEmails', () => {
  it('oculta el correo y su dominio', () => {
    expect(redactEmails('ana@ejemplo.com')).toBe('a***@***');
  });

  it('también dentro de la respuesta del servidor SMTP', () => {
    expect(redactEmails('550 5.1.1 <ana.b+seo@ejemplo.com>: Recipient rejected')).toBe('550 5.1.1 <a***@***>: Recipient rejected');
  });

  it('deja igual un texto sin correos', () => {
    expect(redactEmails('ECONNREFUSED 127.0.0.1:587')).toBe('ECONNREFUSED 127.0.0.1:587');
  });
});
