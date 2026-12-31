# serp-snippet-tools Specification

## Purpose
Dejar que cualquier visitante previsualice su resultado en Google y mida la longitud del title y la description, todo en el navegador.

## Requirements

### Requirement: Simulador SERP
El simulador SERP SHALL permitir escribir un título, una descripción y una URL, y mostrar al momento cómo se verían en los resultados de Google en escritorio y en móvil, con el color de estado según su longitud, igual que la vista previa del panel. Todo el cálculo MUST hacerse en el navegador, sin enviar lo escrito al servidor.

#### Scenario: Vista previa al escribir
- **WHEN** un visitante escribe un título en el simulador
- **THEN** la vista previa de escritorio y la de móvil se actualizan sin recargar la página

#### Scenario: Sin peticiones al servidor
- **WHEN** un visitante usa el simulador
- **THEN** el navegador no envía lo escrito a ninguna API

### Requirement: Idioma de la vista previa
La vista previa SHALL mostrar sus etiquetas en el idioma de la página que la contiene, también en las páginas públicas en inglés, sin depender de la cookie de idioma.

#### Scenario: Página en inglés con cookie en español
- **WHEN** un visitante con la cookie de idioma en español abre `/en/tools/serp-simulator`
- **THEN** las etiquetas de la vista previa están en inglés

### Requirement: Contador de caracteres SEO
El contador SHALL mostrar, para el title y la meta description escritos, su longitud en caracteres y su ancho aproximado en píxeles con la tipografía de los resultados de Google, y si cada uno queda dentro, por debajo o por encima del rango recomendado en escritorio y en móvil. El cálculo MUST hacerse en el navegador.

#### Scenario: Title demasiado largo
- **WHEN** un visitante escribe un title cuyo ancho supera el máximo de escritorio
- **THEN** el contador marca el title como demasiado largo para escritorio

#### Scenario: Campos vacíos
- **WHEN** los dos campos están vacíos
- **THEN** el contador muestra 0 caracteres y 0 píxeles, sin marcar error
