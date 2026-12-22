const EMAIL = /([^\s<>"'(),;:@])[^\s<>"'(),;:@]*@([^\s<>"'(),;:@]+)/g;

/** Oculta las direcciones de un texto destinado a los logs: `ana@ejemplo.com` pasa a `a***@***`. */
export function redactEmails(text: string): string {
  return text.replace(EMAIL, '$1***@***');
}
