# account-signup Specification

## Purpose
Definir el alta de cuentas con el mínimo de fricción: Google o correo y contraseña de al menos 8 caracteres, con el nombre tomado de la cuenta o del correo y sin crear organizaciones.

## Requirements

### Requirement: Formulario de registro de dos campos
El formulario de `/register` SHALL mostrar, en este orden: el botón "Continuar con Google", un separador, el campo de correo, el campo de contraseña con el botón para mostrarla u ocultarla, el botón "Crear cuenta" y el aviso legal. MUST NOT pedir nombre, organización ni confirmación de la contraseña. Con una invitación, el correo MUST venir escrito y no se puede editar.

#### Scenario: Visitante sin invitación
- **WHEN** un visitante abre `/register`
- **THEN** ve "Continuar con Google" antes que cualquier campo, y solo los campos de correo y contraseña

#### Scenario: Mostrar la contraseña
- **WHEN** el visitante pulsa el botón de mostrar en el campo de contraseña
- **THEN** la contraseña se ve como texto, y al pulsarlo otra vez vuelve a ocultarse

#### Scenario: Registro desde una invitación
- **WHEN** un visitante abre `/register` desde una invitación a `ana@ejemplo.com`
- **THEN** el campo de correo muestra `ana@ejemplo.com` y no se puede editar

### Requirement: Contraseña de al menos 8 caracteres al registrarse
El registro con correo SHALL exigir una contraseña de al menos 8 caracteres, tanto en el formulario como en el servidor. El formulario MUST mostrar el error junto al campo sin enviar la petición. El inicio de sesión MUST NOT aplicar esta regla, para que las cuentas existentes con contraseñas más cortas sigan entrando.

#### Scenario: Contraseña corta en el formulario
- **WHEN** el visitante envía el formulario con una contraseña de 7 caracteres
- **THEN** ve el error de longitud mínima junto a la contraseña, y no se crea la cuenta

#### Scenario: Contraseña corta enviada directamente al servidor
- **WHEN** se envía `POST /api/register` con una contraseña de 7 caracteres
- **THEN** la respuesta es 400 con el código `VALIDATION_ERROR`

#### Scenario: Cuenta antigua con contraseña de 6 caracteres
- **WHEN** un usuario registrado antes del cambio inicia sesión con su contraseña de 6 caracteres
- **THEN** entra con normalidad

### Requirement: Nombre de la cuenta sin preguntarlo
Al registrarse con correo, el nombre de la cuenta SHALL ser la parte del correo anterior a la `@`. Al registrarse con Google, el nombre MUST ser el de la cuenta de Google, o la parte del correo anterior a la `@` si Google no lo da. El nombre MUST poder cambiarse después (ver `account-profile`).

#### Scenario: Registro con correo
- **WHEN** un visitante se registra con `maria.lopez@ejemplo.com`
- **THEN** la cuenta queda con el nombre `maria.lopez`

#### Scenario: Registro con Google
- **WHEN** un visitante se registra con una cuenta de Google llamada "María López"
- **THEN** la cuenta queda con el nombre "María López"

### Requirement: El alta no crea organizaciones
Ni el registro con correo ni el primer acceso con Google SHALL crear una organización. El servidor MUST ignorar cualquier nombre de organización enviado en el registro. Quien se registra con una invitación pendiente MUST entrar a la organización que lo invitó, al aceptar la invitación.

#### Scenario: Registro con correo
- **WHEN** un visitante sin invitación termina el registro con correo
- **THEN** la cuenta no pertenece a ninguna organización

#### Scenario: Primer acceso con Google
- **WHEN** un visitante sin invitación entra por primera vez con Google
- **THEN** se crea la cuenta y no se crea ninguna organización

#### Scenario: Nombre de organización en la petición
- **WHEN** se envía `POST /api/register` con `organizationName: "Acme"`
- **THEN** la cuenta se crea y no existe ninguna organización "Acme" asociada a ella

### Requirement: Entrada tras el alta
Al terminar el alta, con correo o con Google, el visitante SHALL entrar con su sesión iniciada. Sin invitación MUST llegar a `/organizations`. Con invitación MUST llegar a la página de la invitación.

#### Scenario: Alta con correo sin invitación
- **WHEN** el visitante termina el registro con correo
- **THEN** su sesión queda iniciada y llega a `/organizations`

#### Scenario: Alta con invitación
- **WHEN** el visitante termina el registro desde una invitación
- **THEN** llega a la página de esa invitación
