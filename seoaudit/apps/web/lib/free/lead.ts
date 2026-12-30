/** Un contacto sin consentimiento de marketing se borra a los 30 días de su último uso. */
export const LEAD_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** Herramienta en la que se dejó el correo: reporte del análisis gratuito o generador de llms.txt. */
export type LeadSource = 'free_report' | 'free_llms_txt';

/** Campo con la fecha del último uso de cada origen. */
const LAST_USE_FIELD: Record<LeadSource, 'lastReportAt' | 'lastLlmsTxtAt'> = {
  free_report: 'lastReportAt',
  free_llms_txt: 'lastLlmsTxtAt',
};

export interface LeadInput {
  email: string;
  /** Host del sitio analizado. */
  domain: string;
  lang: 'es' | 'en';
  marketingConsent: boolean;
  /** Por defecto, el reporte gratuito. */
  source?: LeadSource;
}

/** Clave única del contacto: el mismo correo y dominio es siempre el mismo registro. */
export function leadKey({ email, domain }: Pick<LeadInput, 'email' | 'domain'>) {
  return { email: email.trim().toLowerCase(), domain: domain.toLowerCase() };
}

/**
 * Pipeline de Mongo para un reporte enviado o un llms.txt pedido: escribe el origen como el último y
 * la fecha de uso de ese origen. Con consentimiento el contacto no caduca; sin él, `expiresAt` se renueva. El consentimiento previo se lee del propio documento dentro de la misma
 * operación, así que dos reportes simultáneos no pueden perderlo.
 */
export function leadUpdate(
  { lang, marketingConsent, source = 'free_report' }: Pick<LeadInput, 'lang' | 'marketingConsent' | 'source'>,
  now: Date
) {
  const hadConsent = { $eq: ['$marketingConsent', true] };
  return [
    {
      $set: {
        lang,
        source,
        [LAST_USE_FIELD[source]]: now,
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
