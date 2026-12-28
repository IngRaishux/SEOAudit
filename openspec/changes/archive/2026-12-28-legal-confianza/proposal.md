## Why

seobab.com ya recaba nombres y correos: el registro, el reporte por correo y las invitaciones. La política de privacidad existe, pero le faltan dos cosas que la ley mexicana (LFPDPPP) pide en un aviso de privacidad: el responsable con su domicilio, y separar las finalidades primarias de las secundarias. Además, el sitio no tiene:
- términos de uso;
- una página de contacto;
- una página "Nosotros";
- ninguna señal de confianza en el registro ni junto al campo de URL.

Ahora el sitio capta leads y tiene una página para agencias, así que estas carencias pesan más que antes.

## What Changes

- **Términos de uso** en `/terminos` y `/en/terms`, como páginas de contenido sin indexar. Cubren:
  - el servicio y las cuentas;
  - el uso aceptable: auditar solo sitios propios o con permiso;
  - los límites del plan gratis;
  - los pagos, que hoy no existen;
  - el contenido generado con IA;
  - la limitación de responsabilidad;
  - la ley mexicana como ley aplicable.

  El responsable y el domicilio van como "[a confirmar]".
- **Política de privacidad** (ES y EN):
  - se presenta como "Aviso de privacidad" en español;
  - añade el responsable y el domicilio como "[responsable a confirmar]" y "[domicilio a confirmar]";
  - separa las finalidades primarias de las secundarias e indica cómo negarse a las secundarias;
  - añade los datos del formulario de contacto.

  Las URLs no cambian.
- **Contacto** en `/contacto` y `/en/contact`:
  - correo `contactus@seobab.com` y tiempo de respuesta;
  - formulario corto con nombre, correo y mensaje, protegido con Turnstile y con un campo trampa para robots;
  - el formulario envía el mensaje por correo al buzón de contacto y no lo guarda en la base de datos;
  - límite de 3 mensajes por visitante al día.
- **Nosotros** en `/nosotros` y `/en/about`: por qué nació SEObab, su misión y qué lo distingue. No lleva nombres, fotos ni ubicación de personas.
- **Pie de página:** una columna nueva "Empresa" con Nosotros, Contacto, Aviso de privacidad, Términos y Cookies. La columna "Recursos" deja de listar las páginas de empresa.
- **Registro:** debajo de los botones aparece "Al crear tu cuenta aceptas los Términos y el Aviso de privacidad", con enlaces. Aplica también al alta con Google.
- **Campo de URL:** todos los formularios que lanzan el análisis gratuito muestran "Solo leemos información pública de tu sitio. No pedimos contraseñas.".
- **Analítica:** un evento nuevo cuando se envía el formulario de contacto, sin datos del mensaje. La política lo enumera.
- **Fuera de este cambio:**
  - el botón de WhatsApp, que se añadirá cuando haya número;
  - una página `/cookies` aparte, porque la política ya tiene su sección de cookies y el pie enlaza a ella;
  - las redes sociales;
  - la revisión por un abogado, que sigue siendo necesaria antes de dar los textos por finales.

## Capabilities

### New Capabilities
- `legal-pages`: términos de uso y aviso de privacidad (contenido mínimo, datos de plantilla, sin indexar) y el aviso de aceptación en el registro.
- `company-pages`: páginas Contacto y Nosotros en los dos idiomas, y la columna "Empresa" del pie.
- `contact-form`: formulario de contacto (validación, anti-robots, límite diario, envío por correo sin guardar el mensaje).

### Modified Capabilities
- `free-tools`: añade el aviso de "solo información pública" junto a cada campo de URL del análisis gratuito.
- `funnel-analytics`: añade el evento del formulario de contacto y modifica "Acciones medidas en la política de privacidad".

## Impact

- **Contenido nuevo:** MDX en `content/paginas/{es,en}/` (`terminos`/`terms`, `contacto`/`contact`, `nosotros`/`about`), y ediciones en `politica-de-privacidad.mdx` y `privacy-policy.mdx`.
- **API nueva:** `POST /api/contact`. Reutiliza `verifyTurnstile`, `visitorKey`, `sendMail` y el contador diario de `FreeUsage`, que gana `contacts`. `MailMessage` gana `replyTo`.
- **Variable de entorno nueva y opcional:** `CONTACT_EMAIL`, que vale `contactus@seobab.com` por omisión.
- **Componentes:** un componente MDX nuevo `<FormularioContacto />`, y cambios en `Footer`, `RegisterForm`, `HeroAnalyzeForm`, `FreeAnalyzer` y la llamada final.
- **Textos y analítica:** `lib/i18n/ui.ts`, `lib/content/legal.ts` (rutas de las páginas de empresa y legales) y `lib/analytics/gtag.ts`.
- No hay modelos ni dependencias nuevos.
