# organization-onboarding Specification

## Purpose
Pedir a toda cuenta nueva sin organizaciones que cree la primera y llevarla después al rastreador o al panel.

## Requirements

### Requirement: Paso de crear la primera organización
Cuando un usuario con sesión y sin ninguna organización abre `/organizations`, el sistema SHALL mostrar una pantalla de bienvenida en el idioma de la interfaz (español o inglés), con un título, un único campo para el nombre de la organización y el botón de crearla, sin textos descriptivos adicionales. Un nombre vacío o solo con espacios MUST mostrar un error sin enviar la petición.

#### Scenario: Cuenta nueva en español
- **WHEN** un usuario recién registrado, con la interfaz en español, llega a `/organizations`
- **THEN** ve la pantalla de bienvenida en español con el campo del nombre de la organización y ningún texto en inglés

#### Scenario: Cuenta nueva en inglés
- **WHEN** un usuario sin organizaciones, con la interfaz en inglés, llega a `/organizations`
- **THEN** ve la pantalla de bienvenida en inglés

#### Scenario: Nombre vacío
- **WHEN** el usuario pulsa crear con el campo vacío
- **THEN** ve un error junto al campo y no se crea ninguna organización

#### Scenario: Panel sin organizaciones
- **WHEN** un usuario sin organizaciones abre `/dashboard`
- **THEN** llega a `/organizations` y ve el paso de crear la organización

### Requirement: Destino tras crear la primera organización
Al crear la organización desde la pantalla de bienvenida, el usuario SHALL quedar como propietario. Si en esa pestaña hay un sitio recordado del analizador gratuito, el sistema MUST llevarlo al rastreador de la nueva organización con la URL ya escrita y sin lanzar el rastreo. Si no lo hay, MUST llevarlo al panel de la nueva organización.

#### Scenario: Con un sitio analizado antes del registro
- **WHEN** un visitante analizó `https://ejemplo.com` gratis, pulsó crear cuenta, se registró y creó su organización "Mi agencia"
- **THEN** llega al rastreador de "Mi agencia" con `https://ejemplo.com` escrito, y el rastreo no empieza hasta que lo lance

#### Scenario: Sin sitio analizado
- **WHEN** un usuario se registra directamente y crea su organización
- **THEN** llega al panel de la nueva organización

#### Scenario: Registro con Google desde el analizador
- **WHEN** un visitante pulsa crear cuenta en el aviso del analizador, se registra con Google en la misma pestaña y crea su organización
- **THEN** llega al rastreador con la URL del sitio analizado ya escrita

### Requirement: Invitados sin paso de organización
Quien se registra o entra desde una invitación SHALL llegar a la página de la invitación y, al aceptarla, a la organización que lo invitó, sin pasar por la pantalla de crear organización.

#### Scenario: Registro desde una invitación
- **WHEN** un visitante se registra desde una invitación a la organización "Acme" y la acepta
- **THEN** entra a "Acme" sin ver la pantalla de crear organización
