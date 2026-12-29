# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. Reglas del registro

- [x] 1.1 En `lib/auth/validation.ts`, dejar `RegistrationValues` en `{ email, password }`, subir `PASSWORD_MIN_LENGTH` a 8 y quitar las validaciones de `name` y `confirmPassword` (design, decisión 1). Actualizar `lib/auth/validation.test.ts`: con 7 caracteres falla, con 8 pasa, y `validateLogin` acepta una contraseña de 6. Cambiar `auth.passwordMinLength` y `auth.passwordHint` en `lib/i18n/ui.ts` a 8, en español y en inglés. Verificar con `npx vitest run lib/auth`.
- [x] 1.2 Crear `defaultNameFromEmail(email)` en `lib/auth/` con su prueba: `maria.lopez@ejemplo.com` da `maria.lopez`, se corta a 100 caracteres y nunca devuelve una cadena vacía (design, decisión 3). Verificar con `npx vitest run lib/auth`.

## 2. Alta sin organización

- [x] 2.1 En `app/api/register/route.ts`:
  - hacer `name` opcional y usar `defaultNameFromEmail` si falta;
  - usar `z.string().min(PASSWORD_MIN_LENGTH)`;
  - quitar `organizationName` y la creación de la organización;
  - quitar `organizationId` de la respuesta (design, decisiones 1, 3 y 4).

  Verificar con `npx tsc --noEmit`, y en local que `POST /api/register` con una contraseña de 7 caracteres da 400 `VALIDATION_ERROR`. Con `organizationName: "Acme"`, la cuenta debe crearse sin membresías.
- [ ] 2.2 En el callback `signIn` de Google (`lib/auth/auth.ts`), usar `user.name?.trim() || defaultNameFromEmail(user.email)` como nombre y quitar la creación de "X's Organization" y los imports que sobren (design, decisión 4). Verificar con `npx tsc --noEmit`, y en local que una cuenta nueva de Google llega a `/organizations` sin organizaciones.

## 3. Formulario de registro

- [ ] 3.1 Reescribir `components/RegisterForm.tsx` en el orden de la decisión 2: banner de invitación, error, "Continuar con Google", separador, correo, contraseña con su botón de mostrar, "Crear cuenta", `LegalNotice` y el enlace a iniciar sesión. Quitar nombre, organización y confirmación, ajustar `FIELD_ORDER` y enviar solo `{ email, password }`. Quitar de `ui.ts` las claves que ya nadie use. Verificar con `npx tsc --noEmit` y en el navegador:
  - ES y EN se ven bien;
  - con una invitación, el correo viene escrito y no se puede editar;
  - el error de longitud aparece junto a la contraseña;
  - siguen llegando `sign_up_start` y `sign_up` (consola con `gtag` de depuración).

## 4. Paso de crear la primera organización

- [x] 4.1 Añadir `peekPendingSite()` a `lib/free/pendingSite.ts`, que lee sin borrar con la misma validación que `takePendingSite`, con pruebas en `pendingSite.test.ts` (design, decisión 6). Verificar con `npx vitest run lib/free`.
- [x] 4.2 Añadir las claves `onboarding.organization` (`title`, `label`, `placeholder`, `submit`; sin descripción) en español e inglés a `lib/i18n/ui.ts`, con los textos del design (decisión 5). Verificar con `npx tsc --noEmit`.
- [x] 4.3 Añadir a `CreateOrganizationForm` la prop `variant: 'onboarding' | 'list'`. La variante `onboarding` usa `FormField` con la etiqueta y el error junto al campo y, tras crear, va a `/crawler?org=<id>` si `peekPendingSite()` devuelve un sitio, o a `/dashboard?org=<id>` si no. `list` conserva lo actual (design, decisión 6). Verificar con `npx tsc --noEmit`.
- [ ] 4.4 Reescribir el estado sin organizaciones de `app/organizations/page.tsx` con `getServerTranslations`, las claves de 4.2 y `CreateOrganizationForm variant="onboarding"`, con estilos daisyUI de `cupcake-blue` alineados con `AuthLayout` (design, decisión 5). Verificar en el navegador:
  - registro con correo → pantalla en español sin textos en inglés → crear → panel;
  - analizar `https://ejemplo.com` gratis → "Crear cuenta gratis" → registro con Google → crear organización → rastreador con la URL escrita y sin lanzar;
  - un registro desde una invitación no ve la pantalla.

## 5. Nombre en Ajustes

- [x] 5.1 Crear `app/api/user/profile/route.ts` con `PATCH` (design, decisión 7): 401 sin sesión, 400 `VALIDATION_ERROR` con un nombre vacío o de más de 100 caracteres, y actualización de `users.name` y `updatedAt`. Verificar con `npx tsc --noEmit`, y en local los tres casos.
- [ ] 5.2 En el callback `jwt` de `lib/auth/auth.ts`, volver a leer `users.name` y copiarlo a `token.name` cuando `trigger === 'update'`, sin usar lo que envía el cliente. Añadir a `app/settings/page.tsx` la tarjeta "Perfil" con el campo "Nombre", que guarda con `PATCH /api/user/profile` y llama a `update({ name })`, y las claves `userSettings.profile` en ES y EN. Verificar en el navegador que, al cambiar el nombre, el `Header` lo muestra sin cerrar sesión y que un nombre vacío muestra el error junto al campo.
- [x] 5.3 Traducir la lista de `/organizations` y el resto de textos fijos en un solo idioma (design, decisiones 5 y 8). Verificar con `npx vitest run` y en el navegador, en ES y en EN, a 360 px y en escritorio.

## 6. Verificación final

- [ ] 6.1 Ejecutar `npx tsc --noEmit` y `npx vitest run` en `apps/web` sin errores. Repetir el recorrido completo en el navegador con correo y con Google, en ES y en EN, y comprobar que el inicio de sesión de una cuenta existente con una contraseña de 6 caracteres sigue funcionando.

## Workflow follow-up

- En producción, revisar en GA4 la tasa `sign_up_start` → `sign_up` antes y después del cambio (meta de la propuesta: 60 % o más).
- Más adelante: asistente de tipo de negocio y correo de bienvenida.
