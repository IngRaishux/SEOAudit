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

describe('leadUpdate según el origen', () => {
  it('el reporte sigue escribiendo free_report y lastReportAt', () => {
    const [{ $set }] = leadUpdate({ lang: 'es', marketingConsent: false, source: 'free_report' }, now);
    expect($set).toMatchObject({ source: 'free_report', lastReportAt: now });
    expect($set).not.toHaveProperty('lastLlmsTxtAt');
  });

  it('el generador de llms.txt escribe su origen y lastLlmsTxtAt, con la misma caducidad', () => {
    const [{ $set }] = leadUpdate({ lang: 'en', marketingConsent: false, source: 'free_llms_txt' }, now);
    expect($set).toMatchObject({ source: 'free_llms_txt', lastLlmsTxtAt: now, lang: 'en' });
    expect($set).not.toHaveProperty('lastReportAt');
    expect($set.expiresAt).toEqual(leadUpdate({ lang: 'en', marketingConsent: false }, now)[0].$set.expiresAt);
  });
});

describe('leadKey', () => {
  it('normaliza el correo y el dominio', () => {
    expect(leadKey({ email: ' Ana@Ejemplo.com ', domain: 'Ejemplo.com' })).toEqual({ email: 'ana@ejemplo.com', domain: 'ejemplo.com' });
  });
});
