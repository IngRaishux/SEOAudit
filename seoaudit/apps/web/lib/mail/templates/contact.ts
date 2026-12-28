import type { ContactInput } from '@/lib/contact/input';
import type { Language } from '@/lib/i18n/ui';
import { escapeHtml } from './escapeHtml';

/** Mensaje del formulario de contacto. Es un correo interno: siempre en español y sin enlaces. */
export function contactEmail({ name, email, message }: ContactInput, lang: Language, now: Date) {
  // El asunto es una sola línea: sin saltos ni espacios repetidos del nombre
  const subject = `[SEObab] Contacto de ${name.replace(/\s+/g, ' ')}`;
  const details = [
    ['Nombre', name],
    ['Correo', email],
    ['Idioma', lang],
    ['Fecha', now.toISOString()],
  ];

  const text = [...details.map(([label, value]) => `${label}: ${value}`), '', message].join('\n');
  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#18181b;">
    ${details.map(([label, value]) => `<p style="margin:0;"><strong>${label}:</strong> ${escapeHtml(value)}</p>`).join('\n    ')}
    <p style="margin:24px 0 0;white-space:pre-wrap;">${escapeHtml(message)}</p>
  </body>
</html>`;

  return { subject, html, text };
}
