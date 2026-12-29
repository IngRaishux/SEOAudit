import { toast } from '@seo-optimizer/ui';
import { localizeApiMessage } from '@/lib/i18n/apiMessages';
import { clientLanguage } from '@/lib/i18n/clientLanguage';
import { translations } from '@/lib/i18n/ui';

const common = () => translations[clientLanguage()].common;
// Muchos errores llegan tal cual de la API, siempre en el mismo idioma
const localized = (message: string) => localizeApiMessage(message, clientLanguage());

export function toastSuccess(message: string, title: string = common().success) {
  toast({ variant: 'success', title, description: message });
}

export function toastError(message: string, title: string = common().error) {
  toast({ variant: 'error', title, description: localized(message) });
}

export function toastWarning(message: string, title: string = common().warning) {
  toast({ variant: 'warning', title, description: message });
}

/** Error con botón para repetir la acción que falló (p. ej. el modelo de IA saturado). */
export function toastErrorWithRetry(
  message: string,
  onRetry: () => void,
  { title = common().error, label = common().retry }: { title?: string; label?: string } = {}
) {
  toast({ variant: 'error', title, description: localized(message), action: { label, altText: label, onClick: onRetry } });
}
