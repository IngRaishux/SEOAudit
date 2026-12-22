# Proposal

## Why

Hoy el visitante anónimo obtiene valor en el analizador gratuito y se va sin dejar ningún contacto. Además, nada le indica qué gana al crear una cuenta. Es el momento de mayor intención y no se aprovecha: el punto 3 de la propuesta de rediseño pide convertirlo en contactos y registros. El embudo medido en `05-analitica` ya permite ver el efecto.

## What Changes

- **Reporte por correo (3.1).** En los resultados, un botón "Exportar" abre un formulario de correo. El servidor arma el PDF con el análisis del visitante y se lo envía. Una casilla opcional, sin marcar, pide permiso para enviarle consejos más adelante.
- **Contactos guardados.** Se guardan el correo, el dominio analizado, el idioma y el consentimiento de marketing. Hoy no se envía ningún correo de marketing: la secuencia de nutrición (3.4) queda fuera.
- **Aviso de límite (3.2).** Si el sitemap tiene más URLs que las analizadas, se muestra "Analizamos 20 de las 148 páginas de tu sitio" con el texto de Pro y "[precio a confirmar]". El aviso lleva a la sección de planes y ofrece crear una cuenta.
- **Vista previa GEO bloqueada (3.3).** Se muestra un extracto desenfocado del llms.txt y del JSON-LD armados con las páginas analizadas, con la llamada a Pro y "[precio a confirmar]".
- **Sugerencias con IA solo en la primera página (BREAKING para el modo gratuito).** Sin cuenta, solo se puede generar la sugerencia de la primera página de los resultados. Las demás invitan a registrarse para desbloquearlas. Hoy se puede pedir en cualquier página.
- **Sección de planes en la landing.** Tres planes (Gratis, Pro y Agencia) con "[precio a confirmar]", con el ancla `#plans` y el enlace "Planes" en el menú. Mientras no haya cobros, la sección aclara que la cuenta gratis incluye todo.
- **Continuidad tras el registro.** Las llamadas a crear cuenta llevan la URL analizada. Al terminar el alta, el rastreador de la app la muestra ya escrita.
- **Analítica.** Nuevos eventos de reporte solicitado y de clic en las llamadas de mejora. La política de privacidad (ES y EN) explica que se guardan los contactos y su consentimiento.

Fuera de alcance:
- La secuencia de correos de nutrición (3.4), el envío de correos de marketing y la baja automática.
- Cobros, planes reales, prueba de 14 días y una página `/precios` propia.
- Migrar el análisis gratuito a la cuenta: solo se precarga la URL.
- Cambiar los cupos diarios de rastreo (20 páginas) y de sugerencias (20).

## Capabilities

### New Capabilities
- `free-report-email`: el visitante pide el reporte PDF de su análisis por correo. Cubre los límites contra abusos, el contenido del reporte y el guardado del contacto con su consentimiento.
- `free-upsell`: las invitaciones a mejorar dentro del analizador gratuito. Cubre el aviso de límite de páginas, la vista previa GEO bloqueada, las sugerencias bloqueadas y la precarga de la URL tras el registro.
- `landing-plans`: la sección de planes de la landing con precios de plantilla.

### Modified Capabilities
- `free-tools`: "Sugerencias con IA gratuitas". Sin cuenta, solo la primera página de los resultados admite sugerencia.
- `landing-page`: "Estructura de secciones de la landing". Se añade la sección de planes.
- `public-navigation`: "Enlaces que solo aparecen si su destino existe". Se añade "Planes", que apunta a `#plans`.
- `funnel-analytics`: "Acciones medidas en la política de privacidad". Se añaden el reporte solicitado y los clics de mejora.

## Impact

- **API nueva:**
  - `POST /api/free/report`, que valida el trabajo del visitante, arma el PDF, lo envía y guarda el contacto;
  - `GET /api/free/crawl/:jobId`, que ahora devuelve también el total del sitemap y el extracto GEO.
- **Servidor:**
  - `lib/free/` gana el reporte PDF, el extracto GEO y el cupo de reportes;
  - `lib/mail/mailer.ts` admite adjuntos;
  - nuevo modelo y repositorio `Lead` en Mongo;
  - `freeUsageRepository` lleva un contador de reportes;
  - `app/api/free/suggestions` rechaza las páginas que no son la primera.
- **Cliente:**
  - `FreeAnalyzer.tsx` muestra la exportación, el aviso de límite, la vista previa GEO y el bloqueo de sugerencias;
  - nuevo componente `Plans` en la landing;
  - el menú público muestra "Planes";
  - `RegisterForm`, `/organizations` y `/crawler` pasan la URL precargada.
- **Contenido:** textos i18n (ES y EN) y la política de privacidad en los dos idiomas.
- **Analítica:** `AnalyticsEvents` gana `free_report_requested` y `upsell_click`.
- **Configuración:** reutiliza el SMTP de las invitaciones (`SMTP_*` y `MAIL_FROM`). Sin SMTP, el reporte no se puede enviar y el formulario muestra un error.
- **Dependencias:** ninguna nueva; `jspdf` ya está instalado.
