# Design

## Context

Estado actual relevante (la motivación está en proposal.md):

- **Análisis gratuito.** Antes de este cambio vivía en memoria (`jobStore`) durante una hora (`FREE_SESSION_TTL_MS`). Solo lo ve quien lo lanzó: `freeJobAccess` exige la cookie firmada `free_session` con ese `jobId` y la misma IP. Lanzarlo pide Turnstile.
- **Total del sitemap.** El resultado del crawler ya trae `sitemapTotal`, es decir, las URLs del sitemap antes del tope. `runFreeCrawl` lo conserva en `job.result`, pero `GET /api/free/crawl/:jobId` no lo expone.
- **Cupos.** `FreeUsage` lleva los cupos por visitante y día, con un contador por herramienta y las funciones `reserve*` y `release*`. Los documentos caducan a los dos días.
- **Correo.** `lib/mail/mailer.ts` envía por SMTP con nodemailer, sin adjuntos. Sin `SMTP_HOST` devuelve `SMTP_NOT_CONFIGURED`.
- **PDF.** `jspdf` y `jspdf-autotable` ya se usan en la exportación de la app (`lib/sitePages/export.ts`), con import dinámico en el navegador.
- **llms.txt.** `lib/geo/llmsTxt.ts` tiene `renderLlmsTxt(doc)`, que es determinista. La generación completa de la app (`generateLlmsTxt`) necesita el perfil de negocio y Gemini.
- **Problemas por página.** `lib/free/issues.ts` calcula los problemas de cada página. Lo usa la tabla de resultados.
- **Rastreador de la app.** `/crawler` es cliente, recibe `?org=` y tiene el campo `url` vacío.
- **Registro.** `RegisterForm` termina en `/organizations`, o en la invitación si llega con una.
- **Menú.** `publicNavItems(lang, { hasPosts })` construye el menú y tiene test.
- **Tests.** vitest solo recoge `lib/**/*.test.ts` y `app/**/*.test.ts`.

## Goals / Non-Goals

**Goals:**
- Que el reporte, el extracto GEO y la regla de la primera página se calculen en el servidor con los datos del análisis, nunca con datos del navegador.
- Que la lógica nueva (reporte, extracto, plantillas de planes y URL recordada) viva en `lib/` con tests.
- Que enviar un reporte a correos arbitrarios no sirva para hacer spam.

**Non-Goals:**
- Reutilizar `generateLlmsTxt` o Gemini para la vista previa. Generar con IA para visitantes anónimos cuesta dinero y la vista previa está desenfocada.
- Un sistema de plantillas de correo. El correo del reporte usa HTML en línea, como las invitaciones.
- Cambiar el TTL de una hora del análisis gratuito.

## Decisions

### 1. Endpoint `POST /api/free/report`
El cuerpo es `{ jobId, email, lang, marketingConsent }`. El orden de los pasos:

1. `freeJobAccess`. Si falla, `FORBIDDEN` o `EXPIRED`; el trabajo inexistente se trata como caducado.
2. Exigir `job.status === 'completed'`.
3. Validar el correo con una función propia en `lib/free/report.ts`.
4. Marcar el envío del trabajo con una actualización condicional en Mongo (`claimFreeReport`). Si ya estaba marcado, `ALREADY_SENT`.
5. `reserveReport(visitor, day)`, con 3 envíos al día. Si no queda cupo, `REPORT_LIMIT` con `resetsAt`.
6. Armar el PDF y enviar el correo.
7. Si el envío falla, liberar el cupo, desmarcar el trabajo y devolver `MAIL_FAILED`.
8. Si sale bien, `upsertLead` y devolver 200.

El contacto se guarda solo después de un envío correcto (spec `free-report-email`).

Los códigos de error forman un tipo propio, `FreeReportErrorCode`, que no se añade a `FreeErrorCode`. Así no cambia `ReportableAnalysisError` de la analítica.

- **Sin Turnstile otra vez.** El acceso ya exige la sesión que se obtuvo al pasar Turnstile para lanzar el análisis. Junto con un envío por análisis y 3 al día, mandar correos a terceros resulta caro: cada uno exige un análisis nuevo.
- **Alternativa descartada:** que el navegador mande las filas de la tabla. Permitiría enviar contenido arbitrario a cualquier correo desde nuestro dominio.

### 2. PDF en el servidor con jspdf
`lib/free/report.ts` exporta tres funciones:
- `buildFreeReport(job, lang)`, que devuelve un modelo puro: dominio, fecha, analizadas y total del sitemap, y filas con URL, estado y problemas según `lib/free/issues.ts`;
- `renderFreeReportPdf(model)`, que devuelve un `Buffer` y usa `jspdf` y `jspdf-autotable` en Node;
- `isValidEmail`.

Los textos salen de `ui.ts`, en una clave nueva `freeReport`. El test comprueba que el modelo cuadra y que el PDF empieza con `%PDF`. Así se confirma pronto que jspdf funciona en Node.
- **Alternativa descartada:** `@react-pdf/renderer` o Puppeteer. Serían una dependencia nueva, o un navegador en la función de Vercel.

### 3. Adjuntos en el mailer
`MailMessage` gana `attachments?: { filename: string; content: Buffer; contentType: string }[]`, que se pasa tal cual a nodemailer. Las invitaciones no cambian.

### 4. Modelo `Lead` y su retención
`lib/models/Lead.ts` guarda estos campos:
- `email` (en minúsculas) y `domain` (el host del análisis), con un índice único sobre los dos;
- `lang` y `source: 'free_report'`;
- `marketingConsent` y `marketingConsentAt`;
- `lastReportAt`, `createdAt` y `expiresAt`.

`leadRepository.upsertLead` hace un solo `updateOne` con pipeline y `upsert`, que lee el consentimiento previo en la misma operación, y reintenta si choca con el índice único.

`expiresAt` usa un índice TTL:
- sin consentimiento, se fija a 30 días desde el último reporte;
- con consentimiento, se borra con `$unset` y el contacto se conserva.

Un contacto con consentimiento no lo pierde si después pide otro reporte sin marcar la casilla. El consentimiento solo se retira a petición del usuario, como indicará la política.
- **Alternativa descartada:** guardar todos los contactos para siempre. Un correo sin consentimiento solo sirve para el envío y el control de abuso, así que no se justifica conservarlo.

### 5. Contador de reportes en `FreeUsage`
Se añaden el campo `reports` y las funciones `reserveReport` y `releaseReport`, con el mismo patrón que las sugerencias. `FREE_LIMITS.reports = 3`. El cupo no se muestra en la sección: el aviso solo aparece al alcanzarlo.

### 6. Estado del trabajo con el total del sitemap y el extracto GEO
`FreeJobStatus` gana dos campos, que solo vienen cuando el análisis terminó:
- `sitemapTotal: number | null`;
- `preview: { llmsTxt: string; jsonLd: string } | null`.

`lib/free/geoPreview.ts` arma el extracto así:
- **llms.txt:** un `LlmsDocument` con el título y la descripción de la primera página y hasta 10 enlaces (title y description), renderizado con `renderLlmsTxt`;
- **JSON-LD:** un `@graph` con `WebSite` y `Organization` (nombre, url y descripción de la primera página);
- se cortan las dos en el servidor a 12 líneas o a dos tercios del documento, lo que sea menor.

Así, el navegador nunca recibe el documento completo (spec `free-upsell`). El componente pinta el extracto con `blur-sm select-none` y `aria-hidden="true"`. Su texto explicativo y su botón quedan fuera del desenfoque.

### 7. Regla de la primera página en el servidor y en el cliente
En `app/api/free/suggestions`, si la página pedida no es `normalizeUrl(job.result.pages[0].url)`, la respuesta es `LOCKED` (403) antes de reservar cupo. `LOCKED` se añade a `FreeErrorCode` y a la lista de exclusión de `reportableAnalysisError`.

`summarizePages` conserva el orden de `job.result.pages`, así que la primera fila del cliente y la del servidor coinciden. En `FreeAnalyzer`, la tabla y el panel muestran, para el índice mayor que 0, la invitación de `free-upsell` en lugar del botón.

### 8. URL recordada con `sessionStorage`
`lib/free/pendingSite.ts` exporta dos funciones:
- `rememberPendingSite(url)` guarda la clave `seobab:pending-site`;
- `takePendingSite()` lee, borra y valida la URL con `parseSiteInput`, y devuelve `null` si no es `http` o `https`.

Las invitaciones a crear cuenta del analizador llaman a `rememberPendingSite` en el `onClick` antes de navegar. `/crawler` llama a `takePendingSite()` al montar y rellena `url`. No lanza nada.
- **Alternativa descartada:** pasar `?site=` por `/register`, `/organizations` y `/crawler`. Habría que tocar tres páginas y el `callbackUrl` de Google, y llevar una URL ajena en enlaces de la app. `sessionStorage` sobrevive a la redirección de Google en la misma pestaña.

### 9. Sección de planes
`lib/landing/plans.ts` define los tres planes como datos tipados:
- `id`, si es el destacado y la clave de cada función;
- un valor por plan: incluido, no incluido, una cifra real o la plantilla `[a confirmar]`.

`components/landing/Plans.tsx` es un componente de servidor. Los textos están en `ui.ts`, bajo `home.plans`. El test comprueba que Pro es el único destacado y que ningún plan de pago lleva un precio numérico.

Las acciones según la sesión las calcula `Landing.tsx` con el mismo dato de sesión y herramientas que `LandingActions`. Va entre `UseCases` y `Faq`, con `id="plans"`. El menú añade `plans` en `publicNavItems`, con `landingPath(lang) + '#plans'`, y se actualiza `publicNav.test.ts`.

El aviso de lanzamiento ("la cuenta gratis incluye todo") es la forma honesta de mostrar planes que todavía no se cobran.

### 10. Analítica
`AnalyticsEvents` gana dos eventos:
- `free_report_requested: { marketing_consent: boolean }`, que se envía cuando `POST /api/free/report` responde 200;
- `upsell_click: { placement: 'limit' | 'geo' | 'suggestion'; action: 'plans' | 'register' }`.

### 11. Política de privacidad
En `politica-de-privacidad.mdx` y `privacy-policy.mdx`:
- un apartado nuevo, "Si pides el reporte por correo", que explica qué se guarda, para qué, que el proveedor de correo lo recibe, los 30 días sin consentimiento y cómo retirar el consentimiento o pedir el borrado;
- la lista de acciones medidas actualizada (spec `funnel-analytics`).

### 12. Análisis gratuito en Mongo durante una hora
El modelo `FreeJob` sustituye al `jobStore` en memoria: en Vercel, el rastreo, el sondeo y el reporte pueden ejecutarse en instancias distintas. Guarda el estado, el avance y un resumen de cada página (sin HTML ni texto), y caduca a la hora con un índice TTL. Un análisis que sigue en curso a los 6 minutos se da por fallido. La política de privacidad lo indica.

## Risks / Trade-offs

- [jspdf en el runtime de Node de Vercel] → el test de `renderFreeReportPdf` lo ejecuta en Node desde la primera tarea. Si falla, se usa la build `jspdf/dist/jspdf.node.min.js`.
- [GA4 puede enviar el sitio analizado con los clics de salida de la medición mejorada] → se apaga en la propiedad (Migration Plan); no se puede desde el código.
- [Los planes describen funciones que hoy la cuenta gratis ya tiene] → el aviso de lanzamiento lo aclara. Cuando haya cobros, se quitan el aviso y la plantilla.
- [Sugerencias solo en la primera página: cambia una promesa visible] → la invitación explica que con cuenta se desbloquean todas. Los textos de la sección `#free-tools` que hablen de sugerencias se revisan en la tarea de i18n.
- [Reputación del dominio de envío] → el correo es transaccional, con un solo adjunto y sin enlaces de seguimiento, y usa el mismo `MAIL_FROM` que las invitaciones.

## Migration Plan

1. Desplegar. El índice TTL y el único de `Lead` los crea mongoose al arrancar, igual que los demás modelos. No hay datos que migrar.
2. Comprobar que `SMTP_*` y `MAIL_FROM` están en Production. Sin ellos, el reporte devuelve `MAIL_FAILED`.
3. En GA4, registrar como dimensiones de evento `marketing_consent`, `placement` y `action`. Conviene marcar `free_report_requested` como evento clave.
4. En GA4, dentro de la medición mejorada, apagar "Clics de salida". Es obligatorio antes de publicar: envía la URL de los enlaces de los resultados.
5. Para revertir, basta con el commit. La colección `leads` puede quedarse o borrarse a mano.
