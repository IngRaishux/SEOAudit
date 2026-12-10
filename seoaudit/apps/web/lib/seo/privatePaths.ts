/**
 * Rutas de la aplicación que no deben aparecer en buscadores: panel, API, flujos de cuenta e
 * invitaciones. Módulo sin dependencias de Next para poder usarlo en el middleware y en
 * `content-collections.ts`. Toda ruta nueva de la aplicación debe añadirse aquí: el idioma por
 * ruta y la validación de slugs de contenido dependen de esta lista (ver tests de `app/`).
 */
export const PRIVATE_PATHS = [
  '/api/',
  '/dashboard',
  '/sites',
  '/crawler',
  '/organizations',
  '/organization-settings',
  '/settings',
  '/invite/',
  '/sugerence',
  '/login',
  '/register',
];

/** Primer segmento de cada ruta privada (`/invite/` → `invite`). */
export const PRIVATE_SEGMENTS = PRIVATE_PATHS.map((path) => path.split('/').filter(Boolean)[0]);
