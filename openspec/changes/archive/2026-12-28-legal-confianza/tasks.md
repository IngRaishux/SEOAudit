# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. Rutas de las páginas de empresa y pie

- [x] 1.1 Ampliar `lib/content/legal.ts` con los slugs de `privacy`, `terms`, `contact` y `about` por idioma, `legalPath(kind, lang)` y `COMPANY_SLUGS`, sin romper `privacyPath` (design, decisión 2). Añadir `lib/content/legal.test.ts`: los slugs de cada par se declaran traducción, y `legalPath` devuelve `undefined` para una página que no existe. Verificar que el test pasa.
- [x] 1.2 Reorganizar el `Footer`:
  - columna "Empresa" / "Company" con Nosotros, Contacto, Aviso de privacidad, Términos y el botón de cookies;
  - "Cuenta" solo con registro y login;
  - "Recursos" sin los `COMPANY_SLUGS`.

  Añadir los textos a `lib/i18n/ui.ts` y cambiar `consent.privacy` en español a "Aviso de privacidad". Verificar con `npx tsc --noEmit`, y en el navegador que el pie de `/` y de `/en/agencies` enlaza a las rutas de cada idioma. Mientras no existan las páginas de 2.x, sus enlaces no deben aparecer.

## 2. Contenido legal y de empresa

- [x] 2.1 Crear `content/paginas/es/terminos.mdx` y `content/paginas/en/terms.mdx` con `noindex: true`, `translation` cruzado y los apartados de la spec, con el responsable y el domicilio de plantilla. Verificar:
  - `npx vitest run lib/content` pasa;
  - `/terminos` declara `noindex`;
  - no aparece en `/sitemap.xml` ni en "Recursos".
- [x] 2.2 Editar `politica-de-privacidad.mdx` (título "Aviso de privacidad") y `privacy-policy.mdx`:
  - responsable y domicilio de plantilla;
  - finalidades primarias y secundarias, con cómo negarse;
  - apartado del formulario de contacto;
  - fila del proveedor de correo;
  - `updatedAt`.

  (Design, decisión 4.) Verificar que las dos páginas se ven con el texto nuevo en sus URLs de siempre.
- [x] 2.3 Crear `content/paginas/es/nosotros.mdx` y `content/paginas/en/about.mdx`: origen, misión y lo que distingue a SEObab, sin nombres, fotos, ubicación ni cifras de uso. Verificar que las dos páginas aparecen en `/sitemap.xml` con hreflang cruzado.

## 3. Formulario de contacto

- [x] 3.1 Añadir `replyTo?: string` a `MailMessage` (`lib/mail/mailer.ts`). Añadir `contacts` a `FreeUsage`, con `reserveContact` y `releaseContact` en `freeUsageRepository.ts`, siguiendo el patrón de `reserveReport`, y `CONTACT_LIMIT = 3`. Verificar con `npx tsc --noEmit`.
- [x] 3.2 Crear `lib/contact/input.ts`, con `parseContactInput` y `ContactErrorCode`, y su test. Casos:
  - recorta espacios;
  - nombre de 1 a 100 caracteres;
  - correo inválido;
  - mensaje de 9, 10, 2,000 y 2,001 caracteres;
  - campo trampa relleno.

  Verificar que el test pasa.
- [x] 3.3 Crear `app/api/contact/route.ts` con los pasos de la decisión 5. Añadir un test de la ruta con `sendMail`, `verifyTurnstile` y el repositorio simulados. Casos:
  - el campo trampa responde 200 sin enviar;
  - un token inválido da 403;
  - un cuarto envío da 429;
  - un fallo del correo da 502 y libera el cupo;
  - un envío correcto manda `replyTo` y no registra el mensaje.

  Verificar que el test pasa (añadir la ruta al `include` de vitest si hace falta).
- [x] 3.4 Crear `components/content/ContactForm.tsx` y registrarlo como `FormularioContacto` en `mdxComponents`. Solo se renderiza con Turnstile y SMTP configurados. Añadir los textos en `contactForm` (ES y EN). Verificar en el navegador:
  - errores por campo con `aria-invalid`;
  - envío correcto con mensaje de confirmación;
  - en el límite, un mensaje con el enlace `mailto:`.
- [x] 3.5 Crear `content/paginas/es/contacto.mdx` y `content/paginas/en/contact.mdx` con el correo, el tiempo de respuesta y `<FormularioContacto />`. Verificar:
  - con SMTP configurado, el mensaje llega al buzón con la dirección de respuesta del visitante;
  - sin `SMTP_HOST`, la página muestra solo el correo.

## 4. Señales de confianza

- [x] 4.1 Añadir `register.legalNotice` (ES y EN) y mostrarlo en `RegisterForm` debajo de los botones, con enlaces a términos y aviso que se abren en otra pestaña (design, decisión 7). Verificar en `/register`, en los dos idiomas, que el texto aparece con sus enlaces y que el formulario conserva lo escrito al pulsarlos.
- [x] 4.2 Añadir `freeTools.publicOnly` (ES y EN) y mostrarlo bajo el campo de URL en `HeroAnalyzeForm` y `FreeAnalyzer` (design, decisión 8). Verificar con `curl` que el texto está en el HTML de `/`, `/en` y `/auditoria-seo-gratis`, y que en un viewport de 360 px no hay desplazamiento horizontal.

## 5. Analítica

- [x] 5.1 Añadir `contact_submitted` a `AnalyticsEvents` y emitirlo en `ContactForm` tras un 200 que no venga del campo trampa (el cliente nunca rellena ese campo). Añadir la acción a la sección de medición de los dos MDX de privacidad. Verificar con `npx tsc --noEmit` y en DebugView de GA4 que un envío correcto manda `contact_submitted` sin parámetros. (Comprobado con `npx tsc --noEmit`; la revisión en DebugView queda pendiente hasta producción.)

## 6. Integración

- [x] 6.1 Pasar `npx tsc --noEmit` y `npx vitest run` completos. Recorrer en los dos idiomas el pie, términos, aviso, contacto, nosotros, registro y los formularios de URL.

## Workflow follow-up

- Antes de producción:
  - pedir a un abogado que revise el aviso de privacidad y los términos;
  - sustituir "[responsable a confirmar]" y "[domicilio a confirmar]";
  - confirmar que `contactus@seobab.com` recibe correo (o configurar `CONTACT_EMAIL`).
- Archivar el cambio cuando el usuario lo haya revisado y comprobado.
