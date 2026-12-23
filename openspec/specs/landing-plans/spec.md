# landing-plans Specification

## Purpose
Presenta en la landing los planes de SEObab (Gratis, Pro y Agencia) para que el visitante sepa qué obtiene en cada uno, con precios de plantilla mientras no existan cobros.

## Requirements

### Requirement: Sección de planes
La landing SHALL mostrar una sección de planes con el ancla `#plans` y tres tarjetas: Gratis, Pro (destacada como "Más popular") y Agencia. Cada tarjeta MUST mostrar para quién es, su precio y sus funciones principales. El contenido MUST estar en el HTML del servidor en el idioma de la ruta.

#### Scenario: Visitante abre la sección
- **WHEN** un visitante abre `/#plans`
- **THEN** ve las tarjetas Gratis, Pro y Agencia, con Pro marcada como "Más popular"

#### Scenario: Sin JavaScript
- **WHEN** se solicita `/` sin ejecutar JavaScript
- **THEN** el HTML contiene las tres tarjetas con sus textos

### Requirement: Precios de plantilla
Mientras no existan cobros, los precios de Pro y Agencia SHALL mostrarse como "[precio a confirmar]" ("[price to be confirmed]" en inglés), y el plan Gratis MUST mostrarse como gratuito. Las cifras de límites de Pro y Agencia que aún no estén definidas MUST mostrarse como "[a confirmar]". La sección MUST NOT mostrar selector mensual o anual ni la prueba de 14 días.

#### Scenario: Precio de Pro
- **WHEN** un visitante ve la tarjeta Pro en `/`
- **THEN** su precio dice "[precio a confirmar]"

#### Scenario: Plan Gratis
- **WHEN** un visitante ve la tarjeta Gratis
- **THEN** ve que cuesta $0 y que incluye 20 páginas al día sin guardar

### Requirement: Aviso de lanzamiento
Mientras no existan cobros, la sección SHALL aclarar bajo las tarjetas que una cuenta gratis incluye por ahora todas las funciones de Pro.

#### Scenario: Lectura del aviso
- **WHEN** un visitante lee la sección de planes
- **THEN** ve que, mientras se confirman los precios, la cuenta gratis incluye todas las funciones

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
