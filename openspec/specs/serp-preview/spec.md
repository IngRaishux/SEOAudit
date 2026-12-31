# serp-preview Specification

## Purpose
Vista previa del resultado en Google (escritorio y móvil) que se usa en la landing, el analizador gratuito y el panel, sin aportar encabezados a la página que la contiene.

## Requirements

### Requirement: La vista previa SERP no aporta encabezados
La vista previa del resultado en Google SHALL mostrar el título de ejemplo y las etiquetas de escritorio y móvil como texto que no sea un encabezado (`h1` a `h6`), con el mismo aspecto visual que antes. Esto MUST cumplirse en todos los lugares donde se muestra: la landing, el analizador gratuito y el panel del sitio.

#### Scenario: Analizador gratuito con resultados
- **WHEN** el analizador gratuito muestra la vista previa SERP de una página analizada
- **THEN** la estructura de encabezados de la página no contiene el título de esa página analizada ni las etiquetas "Escritorio" o "Móvil"

#### Scenario: Panel del sitio
- **WHEN** un usuario abre la vista previa SERP de una página en el panel
- **THEN** el título, la URL y la descripción se ven igual que antes, pero ninguno de esos elementos es un encabezado

### Requirement: Indicadores de longitud de la vista previa
La vista previa SHALL seguir marcando el título y la descripción con el color de estado según su longitud en escritorio y en móvil.

#### Scenario: Título demasiado largo
- **WHEN** el título de la página supera el límite de escritorio
- **THEN** el título de la vista previa de escritorio se muestra con el color de advertencia o de error
