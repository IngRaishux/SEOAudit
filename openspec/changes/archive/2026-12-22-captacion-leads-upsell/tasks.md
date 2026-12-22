# Tasks

## 1. Base del servidor

- [x] 1.1 Añadir `attachments` opcionales a `MailMessage` en `lib/mail/mailer.ts` y pasarlos a nodemailer (design, decisión 3). Verificar con `npx tsc --noEmit` y con los tests de invitaciones (`npx vitest run lib/invitations`).
- [x] 1.2 Añadir `reports` a `FreeUsage`, `reserveReport` y `releaseReport` a `freeUsageRepository`, y `FREE_LIMITS.reports = 3` (design, decisión 5). Verificar con `npx vitest run lib/free`.
- [x] 1.3 Crear `lib/models/Lead.ts` y `lib/repositories/leadRepository.ts` con `upsertLead` (design, decisión 4). Necesita el índice único `email+domain`, el índice TTL sobre `expiresAt` y conservar el consentimiento previo. Añadir `lib/free/lead.test.ts` con la función pura que calcula el `$set` y el `$unset`: sin consentimiento caduca a los 30 días; con consentimiento no caduca; un consentimiento previo no se pierde. Verificar con `npx vitest run lib/free/lead.test.ts`.

## 2. Reporte por correo

- [x] 2.1 Crear `lib/free/report.ts` con `buildFreeReport`, `renderFreeReportPdf` e `isValidEmail`, y añadir los textos `freeReport` en ES y EN de `ui.ts` (design, decisión 2). En `report.test.ts`, probar:
  - el modelo de un trabajo de 20 páginas con `sitemapTotal` 148 indica "20 de 148" y los problemas por página;
  - el PDF en ES y en EN empieza con `%PDF`;
  - `ana@` es inválido.

  Verificar con `npx vitest run lib/free/report.test.ts`.
- [x] 2.2 Crear `app/api/free/report/route.ts` con el orden de la decisión 1 y el tipo `FreeReportErrorCode`, y escribir el correo HTML y de texto en los dos idiomas. Verificar con `npx tsc --noEmit` y en local, sin SMTP: la petición devuelve `MAIL_FAILED`, no se crea ningún documento en `leads` y el cupo `reports` sigue en 0.
- [x] 2.3 En `FreeAnalyzer.tsx`, añadir el botón "Exportar" a los resultados terminados y su formulario con estos elementos:
  - correo con validación propia;
  - casilla sin marcar;
  - confirmación con el correo;
  - mensajes para `ALREADY_SENT`, `REPORT_LIMIT` (con la fecha de renovación), `EXPIRED` y `MAIL_FAILED`.

  Verificar en local con un SMTP de pruebas (por ejemplo, Mailpit) que llega el correo con el PDF adjunto y que un segundo envío del mismo análisis muestra "ya enviado".

## 3. Aviso de límite y vista previa GEO

- [x] 3.1 Crear `lib/free/geoPreview.ts` (design, decisión 6) y su test: el extracto de llms.txt y el de JSON-LD tienen 12 líneas como máximo y contienen el nombre de la primera página. Exponer `sitemapTotal` y `preview` en `FreeJobStatus` y en `GET /api/free/crawl/:jobId` solo al terminar. Verificar con `npx vitest run lib/free` y con `npx tsc --noEmit`.
- [x] 3.2 Mostrar en `FreeAnalyzer.tsx` el aviso "Analizamos X de las Y páginas", solo si Y es mayor que X, con "[precio a confirmar]", "Ver planes" (a `#plans`) y "Crear cuenta gratis" (a `/register`, recordando la URL). Mostrar también la vista previa GEO desenfocada, con `aria-hidden`, su texto y "Ver planes". Añadir los textos ES y EN. Verificar en el navegador:
  - un sitio con sitemap de más de 20 URLs muestra el aviso con las cifras correctas;
  - un sitio pequeño no lo muestra;
  - el extracto no se puede seleccionar.

## 4. Sugerencias solo en la primera página

- [x] 4.1 En `app/api/free/suggestions/route.ts`, devolver `LOCKED` (403) antes de reservar cupo si la página no es la primera. Añadir `LOCKED` a `FreeErrorCode` y a la exclusión de `reportableAnalysisError`, con su caso en `lib/analytics/funnel.test.ts`. Verificar con `npx vitest run lib/analytics` y con una petición `curl` a la segunda página, que devuelve 403 sin cambiar el cupo.
- [x] 4.2 En la tabla y en el panel de `FreeAnalyzer.tsx`, sustituir el botón de generar por la invitación a crear cuenta en las páginas con índice mayor que 0. Revisar los textos de `#free-tools` que prometan sugerencias en cualquier página. Verificar en el navegador que solo la primera fila tiene el botón.

## 5. Planes y menú

- [x] 5.1 Crear `lib/landing/plans.ts` y su test: Pro es el único destacado, ningún plan de pago tiene un precio numérico y el plan Gratis refleja `FREE_LIMITS`. Crear `components/landing/Plans.tsx` con los textos `home.plans` en ES y EN, el aviso de lanzamiento y las acciones según la sesión (design, decisión 9). Insertarlo entre `UseCases` y `Faq` con `id="plans"`. Verificar con `npx vitest run lib/landing` y con `curl -s localhost:3000/ | grep -c 'precio a confirmar'`, que debe dar 2 o más.
- [x] 5.2 Añadir "Planes" ("Plans" en inglés) a `publicNavItems`, apuntando a `landingPath(lang) + '#plans'`, y actualizar `publicNav.test.ts`. Verificar con `npx vitest run lib/navigation`.

## 6. URL recordada tras el registro

- [x] 6.1 Crear `lib/free/pendingSite.ts` con `rememberPendingSite` y `takePendingSite` y su test, con un `sessionStorage` simulado (design, decisión 8). El test cubre la URL válida, `javascript:` descartada y el valor que se borra tras leerlo. En `/crawler`, rellenar el campo con `takePendingSite()` al montar. Verificar con `npx vitest run lib/free/pendingSite.test.ts` y en el navegador: tras pulsar "Crear cuenta gratis" en el aviso y registrarse, el rastreador muestra la URL una vez y no lanza nada.

## 7. Analítica y privacidad

- [x] 7.1 Añadir `free_report_requested` y `upsell_click` a `AnalyticsEvents` y emitirlos (design, decisión 10): el primero tras el 200 del reporte y el segundo en cada acción de mejora, con `placement` y `action`. Verificar con `npx tsc --noEmit` y en DebugView de GA4: "Ver planes" en el aviso envía `upsell_click` con `placement=limit` y `action=plans`, y el evento de reporte no lleva el correo. (Comprobado con `npx tsc --noEmit`; la revisión en DebugView queda pendiente hasta producción.)
- [x] 7.2 Actualizar la política de privacidad en ES y EN (design, decisión 11): añadir el apartado del reporte por correo y la lista de acciones medidas. Verificar abriendo las dos páginas y con `npx vitest run lib/seo`.

## 8. Comprobación final

- [x] 8.1 Ejecutar `npx tsc --noEmit`, `npx vitest run` y el lint en `seoaudit/apps/web`, y verificar que pasan sin errores nuevos.
- [x] 8.2 Recorrer el flujo completo en `/` y `/en`:
  - analizar un sitio de más de 20 páginas;
  - ver el aviso y la vista previa;
  - generar la sugerencia de la primera página y ver bloqueadas las demás;
  - exportar por correo;
  - ir a "Ver planes";
  - crear cuenta y ver la URL precargada.

  Verificar que todos los textos están en el idioma de la ruta y que el layout no se rompe a 375 px de ancho.

## Workflow follow-up

- Antes de publicar: apagar "Clics de salida" en la medición mejorada de GA4 (design, Migration Plan).
- En el despliegue: confirmar `SMTP_*` y `MAIL_FROM` en Production y registrar en GA4 las dimensiones `marketing_consent`, `placement` y `action` (design, Migration Plan).
- Avisar a `08-agencias` de que la tarjeta Agencia lleva al registro y que puede apuntarla a `/agencias` cuando exista.
- Archivar `captacion-leads-upsell` en la rama principal después de integrarlo.
- La secuencia de nutrición (3.4) queda para un cambio propio. Usará los contactos con `marketingConsent` y necesita la baja automática.
