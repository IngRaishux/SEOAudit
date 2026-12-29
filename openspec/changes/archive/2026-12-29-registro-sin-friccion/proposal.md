# Proposal

## Why

El formulario de registro pide cinco datos y deja "Continuar con Google" al final. Cada campo de más reduce cuántos visitantes terminan el alta.

Después del alta, la experiencia tampoco es coherente:
- Con correo, la organización es opcional. Si no se escribe, el usuario cae en una pantalla en inglés ("Create Your Organization").
- Con Google, la organización se crea sola con un nombre en inglés ("X's Organization"), sin preguntar.
- El primer rastreo queda a varios clics de distancia, aunque ya se sepa qué sitio quiere analizar.

## What Changes

- **Formulario más corto.** `/register` muestra primero "Continuar con Google", luego un separador y solo **correo** y **contraseña**, con el botón de ver la contraseña que ya existe. Se quitan **Nombre**, **Organización** y **Confirmar contraseña**. El aviso legal del 04 se queda.
- **Contraseña de al menos 8 caracteres** en el registro, en el cliente y en el servidor, en lugar de 6. El inicio de sesión no cambia, así que las cuentas existentes con 6 o 7 caracteres siguen entrando.
- **El nombre se deduce.** Con correo, el nombre es la parte del correo antes de la `@`. Con Google, el nombre de la cuenta de Google, como hasta ahora.
- **Nombre editable en Ajustes.** `/settings` gana un campo "Nombre" para cambiarlo, porque hoy no hay forma de editarlo y deja de pedirse al registrarse.
- **El registro ya no crea organizaciones.** `/api/register` deja de aceptar `organizationName`. El alta con Google deja de crear "X's Organization".
- **Paso "Crea tu organización".** Una cuenta sin organizaciones que entra a `/organizations` ve una pantalla de bienvenida traducida al español y al inglés que solo pide el nombre de la organización.
  - Al crearla, si el visitante analizó un sitio gratis antes de registrarse, va directo al rastreador de esa organización con la URL ya escrita.
  - Si no analizó ninguno, va al panel de la organización.
- **Lista de organizaciones traducida.** Quien ya tiene alguna organización ve `/organizations` en español o en inglés, incluido el nombre de su rol. Los textos en inglés no cambian.
- **Textos fijos de la aplicación traducidos.** Los que quedaban en un solo idioma (rastreador, sugerencias, ajustes, detalle del sitio, 404, avisos y errores de la API) siguen el idioma elegido.
- **Invitaciones sin cambios.** Quien se registra desde una invitación entra a la organización que lo invitó y no ve el paso de crear organización.

Fuera de este cambio:
- **Pasar el análisis anónimo a la cuenta.** El análisis gratuito vive en memoria y no se puede recuperar. Lo que sí se conserva es la URL, que se precarga en el rastreador.
- **Asistente de tipo de negocio y perfil GEO.**
- **Correo de bienvenida.**

## Capabilities

### New Capabilities
- `account-signup`: alta de cuentas con correo o con Google. Cubre los campos del formulario y su orden, las reglas de la contraseña, cómo se obtiene el nombre y que el alta no cree organizaciones.
- `organization-onboarding`: el paso en que una cuenta sin organizaciones crea la primera y llega a su primer rastreo.
- `account-profile`: los datos de la propia cuenta que el usuario puede cambiar. Por ahora, el nombre.

### Modified Capabilities
(ninguna)

`free-upsell` ("URL precargada tras el registro") y `funnel-analytics` ("Inicio del registro") siguen valiendo tal como están. La URL se precarga al llegar al rastreador después de crear la organización, y los eventos `sign_up_start` y `sign_up` no cambian.

## Impact

- **Archivos que cambian**:
  - `components/RegisterForm.tsx`.
  - `lib/auth/validation.ts` y su prueba.
  - `app/api/register/route.ts`.
  - `lib/auth/auth.ts`, en el callback `signIn` de Google.
  - `app/organizations/page.tsx`, en el estado sin organizaciones.
  - `components/CreateOrganizationForm.tsx`, en el destino tras crear.
  - `lib/free/pendingSite.ts`, con una función para consultar sin borrar.
  - `app/settings/page.tsx`, con el campo Nombre.
  - `lib/i18n/ui.ts`.
- **Archivo nuevo**: `app/api/user/profile/route.ts` (`PATCH`, cambiar el nombre).
- **API**: `POST /api/register` acepta `{ email, password }`.
  - `name` pasa a opcional.
  - `organizationName` se ignora.
  - La contraseña mínima sube a 8, y si no se cumple devuelve `VALIDATION_ERROR`.
- **Datos**: las cuentas nuevas pueden quedar sin organizaciones hasta completar el paso. El panel ya redirige a `/organizations` en ese caso.
- **Sin dependencias nuevas** ni variables de entorno.
