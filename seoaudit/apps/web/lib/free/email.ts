// Una sola dirección: sin espacios, comas ni signos con los que nodemailer leería varios destinatarios
const EMAIL = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\.]+(\.[^\s@,;:<>()[\]"\\.]+)+$/;

/** Validación propia del correo, la misma en el formulario y en el servidor. */
export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value);
}
