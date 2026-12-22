# Spec Delta

## MODIFIED Requirements

### Requirement: Enlaces que solo aparecen si su destino existe
Cada enlace del menú SHALL mostrarse solo cuando su destino existe en el idioma de la ruta. "Herramientas" MUST apuntar a la sección `#free-tools` de la landing del idioma y "Planes" a su sección `#plans`. "Blog" MUST aparecer solo si hay al menos un artículo publicado en ese idioma. El menú MUST NOT mostrar enlaces a páginas que no existen, como agencias.

#### Scenario: Sin artículos publicados
- **WHEN** no hay artículos publicados en español y un visitante abre `/`
- **THEN** el menú no muestra "Blog"

#### Scenario: Con artículos publicados
- **WHEN** hay al menos un artículo publicado en español
- **THEN** el menú de las páginas en español muestra "Blog" apuntando a `/blog`

#### Scenario: Herramientas desde una página de contenido
- **WHEN** un visitante abre `/auditoria-seo-gratis` y elige "Herramientas"
- **THEN** llega a `/#free-tools`

#### Scenario: Planes desde una página de contenido
- **WHEN** un visitante abre `/en/blog` y elige "Plans"
- **THEN** llega a `/en#plans`

#### Scenario: Página aún no creada
- **WHEN** no existe una página de agencias
- **THEN** el menú no muestra un enlace a ella
