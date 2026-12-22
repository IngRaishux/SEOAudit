# Spec Delta

## MODIFIED Requirements

### Requirement: Estructura de secciones de la landing
La landing SHALL mostrar, en este orden: hero, "cómo funciona", herramientas, herramientas gratuitas, ejemplos de uso, planes, preguntas frecuentes, llamada final a la acción y pie de página. La landing MUST NOT mostrar una franja de cifras bajo el hero. La página MUST tener un único encabezado de nivel 1, ubicado en el hero.

#### Scenario: Visitante abre la landing
- **WHEN** un visitante abre `/`
- **THEN** ve las secciones en el orden definido, con "Cómo funciona" justo después del hero
- **AND** la sección de planes aparece entre los ejemplos de uso y las preguntas frecuentes
- **AND** la página contiene exactamente un elemento `h1`

#### Scenario: Sin cifras
- **WHEN** un visitante abre `/` o `/en`
- **THEN** no ve la franja "7 herramientas · 2 idiomas · 4 pasos · JSON-LD"
