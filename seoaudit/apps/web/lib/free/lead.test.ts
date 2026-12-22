import { describe, expect, it } from 'vitest';
import { LEAD_TTL_MS, leadKey, leadUpdate } from './lead';

const now = new Date('2026-12-21T12:00:00Z');

// El efecto del pipeline sobre documentos reales lo evalúa Mongo; aquí se fija lo que se le pide
describe('leadUpdate', () => {
  const hadConsent = { $eq: ['$marketingConsent', true] };

  it('sin la casilla caduca a los 30 días, salvo consentimiento previo', () => {
    const [{ $set }] = leadUpdate({ lang: 'es', marketingConsent: false }, now);
    expect($set).toMatchObject({ lang: 'es', source: 'free_report', lastReportAt: now });
    expect($set.marketingConsent).toEqual({ $or: [hadConsent, false] });
    expect($set.marketingConsentAt).toEqual({ $cond: [hadConsent, '$marketingConsentAt', '$$REMOVE'] });
    expect($set.expiresAt).toEqual({ $cond: [hadConsent, '$$REMOVE', new Date('2027-01-20T12:00:00Z')] });
    expect(LEAD_TTL_MS).toBe(30 * 86_400_000);
  });

  it('con la casilla no caduca y conserva la fecha de un consentimiento previo', () => {
    const [{ $set }] = leadUpdate({ lang: 'en', marketingConsent: true }, now);
    expect($set.marketingConsent).toEqual({ $or: [hadConsent, true] });
    expect($set.marketingConsentAt).toEqual({ $cond: [hadConsent, '$marketingConsentAt', now] });
    expect($set.expiresAt).toBe('$$REMOVE');
  });
});

describe('leadKey', () => {
  it('normaliza el correo y el dominio', () => {
    expect(leadKey({ email: ' Ana@Ejemplo.com ', domain: 'Ejemplo.com' })).toEqual({ email: 'ana@ejemplo.com', domain: 'ejemplo.com' });
  });
});
