/** Un contacto sin consentimiento de marketing se borra a los 30 días de su último reporte. */
export const LEAD_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface LeadInput {
  email: string;
  /** Host del sitio analizado. */
  domain: string;
  lang: 'es' | 'en';
  marketingConsent: boolean;
}

/** Clave única del contacto: el mismo correo y dominio es siempre el mismo registro. */
export function leadKey({ email, domain }: Pick<LeadInput, 'email' | 'domain'>) {
  return { email: email.trim().toLowerCase(), domain: domain.toLowerCase() };
}

/**
 * Pipeline de Mongo para un reporte enviado. Con consentimiento el contacto no caduca; sin él,
 * `expiresAt` se renueva. El consentimiento previo se lee del propio documento dentro de la misma
 * operación, así que dos reportes simultáneos no pueden perderlo.
 */
export function leadUpdate({ lang, marketingConsent }: Pick<LeadInput, 'lang' | 'marketingConsent'>, now: Date) {
  const hadConsent = { $eq: ['$marketingConsent', true] };
  return [
    {
      $set: {
        lang,
        source: 'free_report',
        lastReportAt: now,
        marketingConsent: { $or: [hadConsent, marketingConsent] },
        marketingConsentAt: { $cond: [hadConsent, '$marketingConsentAt', marketingConsent ? now : '$$REMOVE'] },
        expiresAt: marketingConsent
          ? '$$REMOVE'
          : { $cond: [hadConsent, '$$REMOVE', new Date(now.getTime() + LEAD_TTL_MS)] },
        createdAt: { $ifNull: ['$createdAt', now] },
        updatedAt: now,
      },
    },
  ];
}
