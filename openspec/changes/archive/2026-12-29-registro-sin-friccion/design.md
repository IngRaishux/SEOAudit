# Design

## Context

- **`components/RegisterForm.tsx`.**
  - Campos: `name`, `email`, `organizationName` (opcional y oculto con invitación), `password` y `confirmPassword`. El botón de Google va después del separador.
  - Valida con `validateRegistration` (`lib/auth/validation.ts`, `PASSWORD_MIN_LENGTH = 6`) y envía a `POST /api/register`.
  - Después llama a `signIn('credentials')` y lleva a `inviteCallbackUrl(invite)`, que es `/organizations` o `/invite/<token>`.
  - Ya emite `sign_up_start` y `sign_up`.
- **`app/api/register/route.ts`.**
  - Esquema zod con `name` obligatorio, `password.min(6)` y `organizationName` opcional.
  - Solo crea organización si llega `organizationName` y no hay invitación pendiente.
- **`lib/auth/auth.ts`, callback `signIn` de Google.** La primera vez inserta el usuario con `name: user.name || ''` y, sin invitación pendiente, crea "`${name}'s Organization`" con `createOrganizationWithOwner`.
- **El token y la sesión.** El callback `jwt` no maneja `trigger === 'update'`. `session.user.name` sale del token, así que hoy un cambio de nombre no se vería hasta volver a iniciar sesión.
- **`app/organizations/page.tsx`.**
  - Es un componente de servidor.
  - Sin membresías, muestra "Create Your Organization" con `CreateOrganizationForm`. Los textos están fijos en inglés.
  - Con membresías, muestra la lista ("Select Organization"), también en inglés.
- **`app/dashboard/page.tsx`.** Ya redirige a `/organizations` si el usuario no tiene organizaciones.
- **`components/CreateOrganizationForm.tsx`.** Hace `POST /api/organizations` (crea la organización con el usuario como `owner`) y luego `router.push('/dashboard?org=<id>')`. El error de nombre vacío va a un toast.
- **`lib/free/pendingSite.ts`** (del 03).
  - `rememberPendingSite(url)` guarda en `sessionStorage` cuando se pulsa una invitación a crear cuenta.
  - `takePendingSite()` lo lee y lo borra, y lo usa `app/crawler/page.tsx` (que necesita `?org=`).
  - `sessionStorage` sobrevive a la ida y vuelta a Google en la misma pestaña.
- **`packages/ui` `Input`.** Con `type="password"` ya incluye el botón de ver u ocultar.
- **`app/settings/page.tsx`.** Es un componente de cliente. Muestra `session.user.name` y no permite editarlo. `/api/user/settings` guarda preferencias en `UserSettings`, no en `users`.

## Goals / Non-Goals

**Goals:**
- Un formulario de alta con Google primero y solo dos campos.
- Que el alta sea igual con correo y con Google: ninguno crea organización, y los dos llevan al paso de crearla.
- Que ese paso esté traducido y lleve al primer rastreo con la URL precargada si la hay.
- Permitir cambiar el nombre, ya que no se pide al registrarse.

**Non-Goals:**
- Pasar el análisis anónimo a la cuenta.
- Asistente de tipo de negocio y perfil GEO.
- Correo de bienvenida.
- Cambiar la regla de la contraseña en el inicio de sesión.
- Verificar el correo.

## Decisions

### 1. Validación compartida del registro con dos campos
- `RegistrationValues` queda en `{ email, password }`.
- `PASSWORD_MIN_LENGTH` pasa a 8, y `validateRegistration` deja de validar `name` y `confirmPassword`.
- La regla del servidor sale de la misma constante: `z.string().min(PASSWORD_MIN_LENGTH)`. Así cliente y servidor no pueden divergir.
- `validateLogin` no cambia.
- Los textos `auth.passwordMinLength` y `auth.passwordHint` pasan a decir 8, en español y en inglés.
- Las claves de `confirmPassword`, `passwordsDoNotMatch` y `organizationPlaceholder` se quitan de `ui.ts` si nadie más las usa.

### 2. Orden del formulario
- Primero va el banner de invitación, si lo hay.
- Después, la alerta de error, el botón "Continuar con Google", el separador "o" y el `form` con correo, contraseña y "Crear cuenta".
- Al final, `LegalNotice` y el enlace "¿Ya tienes cuenta?".
- `FIELD_ORDER` queda en `['email', 'password']`.
- La petición envía solo `{ email, password }`.

### 3. Nombre deducido en el servidor
- Una función `defaultNameFromEmail(email)` en `lib/auth/` devuelve la parte anterior a la `@`, sin espacios en los extremos y cortada a 100 caracteres. Si no queda nada, devuelve el correo completo.
- **Registro con correo.** `/api/register` usa `name` si llega no vacío; si no, el nombre deducido. `name` pasa a ser opcional en el esquema, para no romper clientes viejos.
- **Google.** El callback `signIn` usa `user.name?.trim() || defaultNameFromEmail(user.email)`.
- Se prueba con unidades: `maria.lopez@ejemplo.com` da `maria.lopez`, y un correo raro no deja el nombre vacío.

### 4. Quitar la creación de organizaciones del alta
- En `/api/register` se borran `organizationName` del esquema y el bloque que crea la organización. Zod descarta las claves desconocidas, así que una petición con `organizationName` sigue funcionando y lo ignora.
- La respuesta deja de incluir `organizationId`. El cliente no la usa.
- En el callback de Google se borra el bloque que crea "X's Organization". `hasPendingInvitation` deja de usarse ahí y se quita su import si sobra.
- **Alternativa descartada:** crear una organización por defecto con nombre traducido. El usuario pidió que la cuenta nueva pida crearla.

### 5. Pantalla de bienvenida en `/organizations`
- El estado sin membresías se reescribe con `getServerTranslations(await getRequestLanguage())` y claves nuevas en `ui.ts`, en `onboarding.organization`: `title`, `label`, `placeholder` y `submit`. Sin descripción ni texto de apoyo: solo el título y el campo.
- **Texto propuesto:**
  - título: "Crea tu organización" / "Create your organization";
- Usa los componentes daisyUI del tema `cupcake-blue` (`card`, `fieldset`/`input`, `btn btn-primary`) y el mismo ancho que `AuthLayout`, para que se vea como la continuación del registro.
- La lista de organizaciones de quien ya tiene alguna conserva su aspecto y sus textos en inglés, y se traduce al español con las claves `organizationsList` y los nombres de rol de `team.roles`.

### 6. Destino tras crear la organización
- `CreateOrganizationForm` recibe la prop `variant: 'onboarding' | 'list'`.
- **Variante `onboarding`.**
  - Muestra la etiqueta y el error de nombre vacío junto al campo, con `FormField`, en vez de un toast.
  - Tras crear, consulta `peekPendingSite()`, una función nueva en `pendingSite.ts` que lee sin borrar y valida igual que `takePendingSite`:
    - si hay sitio, va a `/crawler?org=<id>`, y el rastreador lo consume con `takePendingSite()` como hoy;
    - si no lo hay, va a `/dashboard?org=<id>`.
- **Variante `list`.** Mantiene el comportamiento actual.
- **Alternativa descartada:** consumir el sitio en el formulario y pasarlo por query (`?url=`). Pondría la URL del cliente en el historial y en los logs sin necesidad.

### 7. Cambiar el nombre
- **API nueva.** `PATCH /api/user/profile` con `{ name }`:
  - obtiene el usuario de la sesión con `getSessionUserId()`; sin sesión, 401;
  - valida con zod: `trim`, de 1 a 100 caracteres; si falla, 400 `VALIDATION_ERROR`;
  - actualiza `users.name` y `updatedAt` en la colección `users` (driver nativo, como `/api/register`);
  - responde `{ name }`.
- **Sesión.** El callback `jwt` añade: si `trigger === 'update'`, vuelve a leer `users.name` por el correo del token y lo copia a `token.name`. El cliente llama a `update({ name })` de `useSession` tras guardar, para que el `Header` y Ajustes muestren el nombre nuevo sin cerrar sesión.
  - El valor del token sale siempre de la base de datos, ya validado por la API. El callback ignora lo que envía el cliente. Cuesta una consulta por cada `update()`, que solo ocurre al guardar el nombre.
- **Ajustes.** `app/settings/page.tsx` gana, arriba de las preferencias, una tarjeta "Perfil" con el campo "Nombre" y el botón "Guardar", sin texto descriptivo. Los textos van en `userSettings.profile` en `ui.ts`.

### 8. Textos fijos en un solo idioma
- Los textos de las páginas de servidor de la aplicación se pintan con `<TranslatedText>`, que sigue el idioma en pantalla: al volver con «Atrás» la página guardada no queda en el idioma anterior, sin pedir nada al servidor.
- Todos los textos visibles salen de `ui.ts`. Los componentes de `packages/ui` no conocen el idioma: reciben sus textos por props, con el texto en inglés como valor por defecto.
- **Mensajes de la API.** La API sigue respondiendo igual. El cliente traduce los mensajes conocidos con `localizeApiMessage`, que los busca en `apiMessages` (`ui.ts`), y muestra tal cual los desconocidos. `lib/toast.ts` lo aplica a todos los avisos de error.
- **Alternativa descartada:** devolver un código en cada error. Es más robusto, pero cambia el contrato de la API.

## Risks / Trade-offs

- **[Cuentas sin organización]** Un usuario que abandona en el paso de organización queda con una cuenta sin organizaciones. → El panel ya redirige a `/organizations`, y el inicio de sesión lleva ahí, así que la próxima vez retoma el paso.
- **[Sesión obsoleta al crear la organización]** `session.user.organizations` se calcula en cada `session()`, así que no hay token obsoleto. `/dashboard?org=` ya funciona hoy después de crear la organización.
- **[`sessionStorage` y Google]** Si el visitante empieza en una pestaña y termina el alta en otra (por ejemplo, abriendo el enlace de Google en una pestaña nueva), la URL no se precarga y llega al panel. Es aceptable y coincide con lo que ya dice `free-upsell`.
- **[Contraseñas de 6 o 7 caracteres]** Solo afectan al alta. `validateLogin` no mira la longitud, así que las cuentas existentes siguen entrando.
- **[Organizaciones de Google ya creadas]** Las "X's Organization" que ya existen no se tocan. El usuario puede renombrarlas en los ajustes de la organización.
