import { BRAND_NAME } from '@/lib/brand';
import { CONTACT_ADDRESS } from '@/lib/contact/config';

export interface ResponsibleParty {
  name: string;
  address?: string;
  email: string;
}

/**
 * Responsable que muestran los textos legales. El nombre y el domicilio son datos personales y el
 * repositorio es público: solo viven en variables de entorno. Sin ellas quedan la marca y el correo.
 */
export function responsibleParty(env: Record<string, string | undefined> = process.env): ResponsibleParty {
  const address = env.LEGAL_RESPONSIBLE_ADDRESS?.trim();
  return {
    name: env.LEGAL_RESPONSIBLE_NAME?.trim() || BRAND_NAME,
    ...(address && { address }),
    email: CONTACT_ADDRESS,
  };
}
