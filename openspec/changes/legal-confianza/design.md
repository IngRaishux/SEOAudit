## Context

- **Páginas de contenido.** Son MDX en `content/paginas/{es,en}/` y se sirven por `app/[slug]` y `app/en/[slug]`. El frontmatter admite `noindex`, que deja la página fuera del sitemap, de `llms.txt` y de "Recursos", y `translation`, que da el hreflang. Los MDX solo pueden usar los componentes de `components/content/mdxComponents.tsx`.
- **Política de privacidad.** Ya existe (`politica-de-privacidad.mdx` / `privacy-policy.mdx`, con `noindex`) y es completa: datos por caso, IA, proveedores, cookies, conservación y derechos (incluidos los ARCO). `lib/content/legal.ts` expone `privacyPath(lang)`. Le faltan el responsable con domicilio y la distinción entre finalidades primarias y secundarias.
- **Pie de página.** `components/landing/Footer.tsx` tiene las columnas Producto, Recursos (todas las páginas indexables y el blog) y Cuenta (registro, login, privacidad y el botón de cookies).
- **Piezas del análisis gratuito que se reutilizan:**
  - `verifyTurnstile` en `lib/free/turnstile.ts` y `turnstileSiteKey()` en `lib/free/config.ts`;
  - `useTurnstile`, el hook de cliente;
  - `visitorKey(headers)`;
  - el contador diario `FreeUsage`, con `reserveReport`/`releaseReport` como modelo;
  - `isValidEmail` en `lib/free/email.ts`.
- **Correo.** `sendMail` (`lib/mail/mailer.ts`) nunca lanza y devuelve `SMTP_NOT_CONFIGURED` si falta `SMTP_HOST`. `MailMessage` no tiene `replyTo`.
- **Formularios de URL:** `HeroAnalyzeForm` (lo usan el hero y la llamada final a través de `LandingActions`) y `FreeAnalyzer` (la sección de herramientas gratuitas y el `<Analizador />` de las páginas de contenido).
- **Registro.** `RegisterForm.tsx` tiene el formulario con correo y el botón de Google.

## Goals / Non-Goals

**Goals:**
- Cubrir lo mínimo que pide la ley mexicana para recabar datos, con plantillas donde falten datos reales.
- Dar al visitante formas visibles de saber quién está detrás y cómo escribir.
- Reutilizar lo que ya existe: contenido MDX, Turnstile, cupos y correo.

**Non-Goals:**
- Textos legales definitivos: los revisa un abogado.
- WhatsApp, redes sociales y una página `/cookies` aparte.
- Guardar los mensajes de contacto o crear una bandeja en el panel.
- Una casilla obligatoria de aceptación en el registro.
- Cambiar las URLs de la política de privacidad.

## Decisions

### 1. Páginas como contenido MDX
Las nuevas páginas son MDX:
- términos: `terminos` / `terms`, con `noindex: true`;
- contacto: `contacto` / `contact`, indexable;
- nosotros: `nosotros` / `about`, indexable.

Cada par se enlaza con `translation`. Así heredan el layout, los metadatos, el hreflang, el sitemap y `llms.txt` (salvo las `noindex`) sin código nuevo.

**Alternativa descartada:** rutas React como `/agencias`. Estas páginas son casi todo texto, y el formulario cabe como componente MDX.

### 2. Rutas de empresa y legales en `lib/content/legal.ts`
`lib/content/legal.ts` reúne los slugs por idioma de las cuatro páginas (`privacy`, `terms`, `contact`, `about`) y exporta:
- `legalPath(kind, lang)`, que devuelve `undefined` si la página es un borrador en producción, igual que hoy `privacyPath`;
- `COMPANY_SLUGS`, el conjunto de slugs de esas páginas.

`privacyPath` se mantiene como atajo.

En el `Footer`:
- la columna nueva "Empresa" (`footer.company`) muestra Nosotros, Contacto, Aviso de privacidad, Términos y `CookieSettingsButton`, cada enlace solo si su página existe;
- "Recursos" filtra los slugs de `COMPANY_SLUGS`;
- "Cuenta" queda con registro y login.

### 3. Plantillas del responsable
El texto va escrito tal cual en el MDX: "[responsable a confirmar]" y "[domicilio a confirmar]" (en inglés, "[controller to be confirmed]" y "[address to be confirmed]"). No se crea un componente: cuando el titular dé los datos, se edita el MDX, y la revisión legal también se hace sobre el MDX.

### 4. Aviso de privacidad
- **Título:** el MDX en español pasa a llamarse "Aviso de privacidad" (`navTitle` igual). En inglés sigue siendo "Privacy policy". Los textos `consent.privacy` del pie y del banner cambian a "Aviso de privacidad". El slug no cambia, así no hay redirecciones.
- **Responsable:** "Quién es responsable de tus datos" añade los datos de plantilla.
- **Finalidades:** "Para qué usamos tus datos" se divide en **Finalidades primarias** (servicio, envíos pedidos, protección) y **Finalidades secundarias** (consejos por correo y medición). Las secundarias indican cómo negarse: dejar la casilla sin marcar, el botón "Cookies" o escribir al correo de contacto.
- **Formulario de contacto:** el apartado nuevo "Si nos escribes por el formulario de contacto" explica que se envían nombre, correo y mensaje al buzón de contacto, que no se guardan en la base de datos y que se usa un identificador derivado de la IP para el límite diario.
- **Proveedores:** la fila "Proveedor de correo" añade "mensajes de contacto".
- **Fecha:** se actualiza `updatedAt`.

### 5. `POST /api/contact`
Recibe un cuerpo JSON `{ name, email, message, token, website, lang }`, donde `website` es el campo trampa. Pasos, en orden:
1. Si `website` no está vacío, responde 200 `{ ok: true }` sin hacer nada más.
2. Valida con `lib/contact/input.ts`: `parseContactInput` recorta espacios, exige nombre de 1 a 100 caracteres, `isValidEmail` y mensaje de 10 a 2,000 caracteres. Si falla, responde 400 `INVALID` con los campos que fallaron (`fields`).
3. Si falta `SMTP_HOST` o alguna clave de Turnstile (`contactFormEnabled`), responde 503 `UNAVAILABLE`. Va antes de la verificación porque, sin la clave secreta, `verifyTurnstile` siempre falla y daría un 403 engañoso. La página no muestra el formulario en ese caso (decisión 6), así que esto es solo una defensa.
4. Comprueba `verifyTurnstile(token, clientIp)`. Si falla, responde 403 `FORBIDDEN`.
5. Llama a `reserveContact(visitor, day)` sobre `FreeUsage.contacts`, con `CONTACT_LIMIT = 3`. Si no queda cupo, responde 429 `LIMIT`; si falla la base de datos, 503 `UNAVAILABLE`.
6. Llama a `sendMail`:
   - `to: process.env.CONTACT_EMAIL ?? 'contactus@seobab.com'`;
   - `replyTo: email`;
   - asunto `[SEObab] Contacto de <nombre>`;
   - texto y HTML escapado con el nombre, el correo, el mensaje, el idioma y la fecha.
   
   Si el envío falla, llama a `releaseContact` y responde 502 `MAIL_FAILED`.
7. Responde 200 `{ ok: true }`.

Detalles:
- El mensaje y el correo no se escriben en los logs.
- `MailMessage` gana `replyTo?: string`, que se pasa tal cual a nodemailer.
- `ContactErrorCode = 'INVALID' | 'FORBIDDEN' | 'UNAVAILABLE' | 'LIMIT' | 'MAIL_FAILED'`.

**Alternativa descartada:** guardar los mensajes en un modelo `ContactMessage`. Habría que retenerlos, declararlos y hacer una pantalla para verlos. Con el correo basta para el volumen actual.

### 6. Componente `<FormularioContacto />`
`components/content/ContactForm.tsx` es un componente cliente con:
- campos nombre, correo y mensaje con sus `label`;
- un contador de caracteres para el mensaje;
- el campo `website` oculto fuera de pantalla, con `tabIndex={-1}` y `autoComplete="off"`;
- Turnstile mediante `useTurnstile`.

Los errores por campo usan `aria-invalid` y `aria-describedby`. El estado del envío se anuncia en un `role="status"`.

`mdxComponents(lang)` lo registra como `FormularioContacto`. El componente se renderiza solo si las dos claves de Turnstile y `SMTP_HOST` existen (`contactFormEnabled`): en otro caso devuelve `null` y la página conserva el correo escrito en el MDX.

Los textos van en `translations[lang].contactForm`. Si el envío falla o se alcanza el límite, el mensaje de error incluye el enlace `mailto:`.

### 7. Aviso de aceptación en el registro
`RegisterForm` muestra debajo de los botones el texto `register.legalNotice`, con enlaces a `legalPath('terms', lang)` y `legalPath('privacy', lang)`. Los enlaces se abren en otra pestaña (`target="_blank"`, `rel="noopener"`) para no perder lo escrito. Si una de las páginas no existe (borrador en producción), su enlace se omite y el texto se adapta.

### 8. Aviso de información pública
`freeTools.publicOnly` es "Solo leemos información pública de tu sitio. No pedimos contraseñas." y se pinta como `<p>` pequeño bajo el campo en `HeroAnalyzeForm` y en el formulario de `FreeAnalyzer`. Lleva un icono de candado de Remix con `aria-hidden`.

### 9. Analítica
- En `AnalyticsEvents` se añade `contact_submitted: Record<string, never>`, que se emite tras el 200 real (no en la respuesta del campo trampa, que no llega a enviar).
- La sección de medición de la política añade la acción.

## Risks / Trade-offs

- **Textos legales sin revisión de abogado.** → Las plantillas lo dejan visible, y la tarea final lo recuerda. Los términos no prometen nada que no exista: pagos, SLA, etc.
- **Spam por el formulario.** → Turnstile, campo trampa y 3 mensajes al día por visitante. El correo llega con `replyTo` del visitante, sin enlaces activos en el HTML (el texto se escapa).
- **El buzón `contactus@seobab.com` debe existir y recibir.** → `CONTACT_EMAIL` permite cambiarlo. Hay que comprobarlo en producción.
- **Cambiar "Política" por "Aviso" en español.** → Solo cambian el título y las etiquetas. La URL y los enlaces existentes siguen funcionando.

## Migration Plan

No hay migraciones: `FreeUsage.contacts` tiene `default: 0`, y el filtro `$not: { $gte }` trata como 0 los documentos antiguos. Para volver atrás basta con revertir el commit.

## Open Questions

- ¿"2 días hábiles" es un tiempo de respuesta que puedes cumplir? La propuesta decía "24 h hábiles". Puse 2 días como valor más seguro para un proyecto personal.
