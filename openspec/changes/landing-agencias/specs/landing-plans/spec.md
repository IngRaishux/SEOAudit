## MODIFIED Requirements

### Requirement: Acciones de los planes según la sesión
Sin sesión, la tarjeta Gratis SHALL llevar a analizar gratis (el formulario de `#free-tools`, o el registro si las herramientas gratuitas están desactivadas), la tarjeta Pro MUST llevar al registro y la tarjeta Agencia MUST llevar a la página de agencias del idioma (`/agencias` o `/en/agencies`) con el texto "Ver plan para agencias" ("See the agency plan"). Con sesión, las tres MUST llevar al panel.

#### Scenario: Visitante sin sesión
- **WHEN** un visitante sin sesión pulsa la acción de la tarjeta Pro
- **THEN** llega a `/register`

#### Scenario: Agencia sin sesión
- **WHEN** un visitante sin sesión en `/en` pulsa la acción de la tarjeta Agencia
- **THEN** llega a `/en/agencies`

#### Scenario: Usuario con sesión
- **WHEN** un usuario autenticado pulsa la acción de cualquier tarjeta
- **THEN** llega a `/dashboard`
