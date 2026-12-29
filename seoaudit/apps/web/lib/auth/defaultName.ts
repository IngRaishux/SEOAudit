export const NAME_MAX_LENGTH = 100;

// Nombre inicial de una cuenta cuando no se pide al registrarse: la parte del correo antes de la @
export function defaultNameFromEmail(email: string): string {
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  const local = (at === -1 ? trimmed : trimmed.slice(0, at)).trim();
  return (local || trimmed).slice(0, NAME_MAX_LENGTH);
}
