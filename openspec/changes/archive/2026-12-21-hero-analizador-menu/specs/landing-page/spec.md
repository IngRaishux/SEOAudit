# Spec Delta

## MODIFIED Requirements

### Requirement: Llamadas a la acción según la sesión
El hero y la llamada final SHALL mostrar acciones según el estado de autenticación: sin sesión y con las herramientas gratuitas activas, el formulario de URL con "Analizar gratis" (definido en `landing-hero-analyzer`) y, en el hero, un enlace secundario a "Cómo funciona"; sin sesión y con las herramientas gratuitas desactivadas, "Empezar gratis" (a `/register`); con sesión, "Ir al rastreador" (a `/crawler`) y "Ver panel" (a `/dashboard`). Ni el hero ni la llamada final MUST mostrar "Iniciar sesión": ese acceso está en el menú.

#### Scenario: Visitante sin sesión
- **WHEN** un visitante sin sesión ve el hero con las herramientas gratuitas activas
- **THEN** ve el campo de URL con "Analizar gratis" y un enlace a "Cómo funciona"
- **AND** no ve "Iniciar sesión" en el hero ni en la llamada final

#### Scenario: Visitante sin sesión y herramientas apagadas
- **WHEN** un visitante sin sesión ve el hero con las herramientas gratuitas desactivadas
- **THEN** ve "Empezar gratis" enlazando a `/register`

#### Scenario: Usuario con sesión
- **WHEN** un usuario autenticado ve el hero
- **THEN** ve "Ir al rastreador" enlazando a `/crawler` y "Ver panel" enlazando a `/dashboard`

### Requirement: Estructura de secciones de la landing
La landing SHALL mostrar, en este orden: hero, "cómo funciona", herramientas, herramientas gratuitas, ejemplos de uso, preguntas frecuentes, llamada final a la acción y pie de página. La landing MUST NOT mostrar una franja de cifras bajo el hero. La página MUST tener un único encabezado de nivel 1, ubicado en el hero.

#### Scenario: Visitante abre la landing
- **WHEN** un visitante abre `/`
- **THEN** ve las secciones en el orden definido, con "Cómo funciona" justo después del hero
- **AND** la página contiene exactamente un elemento `h1`

#### Scenario: Sin cifras
- **WHEN** un visitante abre `/` o `/en`
- **THEN** no ve la franja "7 herramientas · 2 idiomas · 4 pasos · JSON-LD"

