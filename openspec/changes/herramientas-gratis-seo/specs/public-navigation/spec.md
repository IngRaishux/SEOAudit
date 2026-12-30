## MODIFIED Requirements

### Requirement: Enlaces que solo aparecen si su destino existe
Cada enlace del menú SHALL mostrarse solo cuando su destino existe en el idioma de la ruta. "Herramientas" ("Tools") MUST apuntar al índice de herramientas del idioma (`/herramientas` o `/en/tools`), "Planes" a la sección `#plans` de la landing del idioma y "Para agencias" ("For agencies") a la página de agencias del idioma (`/agencias` o `/en/agencies`). "Blog" MUST aparecer solo si hay al menos un artículo publicado en ese idioma. El menú MUST NOT mostrar enlaces a páginas que no existen.

#### Scenario: Sin artículos publicados
- **WHEN** no hay artículos publicados en español y un visitante abre `/`
- **THEN** el menú no muestra "Blog"

#### Scenario: Con artículos publicados
- **WHEN** hay al menos un artículo publicado en español
- **THEN** el menú de las páginas en español muestra "Blog" apuntando a `/blog`

#### Scenario: Herramientas desde una página de contenido
- **WHEN** un visitante abre `/auditoria-seo-gratis` y elige "Herramientas"
- **THEN** llega a `/herramientas`

#### Scenario: Herramientas en inglés
- **WHEN** un visitante abre `/en` y elige "Tools"
- **THEN** llega a `/en/tools`

#### Scenario: Planes desde una página de contenido
- **WHEN** un visitante abre `/en/blog` y elige "Plans"
- **THEN** llega a `/en#plans`

#### Scenario: Para agencias en cada idioma
- **WHEN** un visitante abre `/` y elige "Para agencias"
- **THEN** llega a `/agencias`
- **AND** desde `/en` el enlace "For agencies" lleva a `/en/agencies`

#### Scenario: Orden de los enlaces
- **WHEN** hay artículos publicados y un visitante abre `/`
- **THEN** el menú muestra "Herramientas", "Planes", "Para agencias" y "Blog", en ese orden

#### Scenario: Página aún no creada
- **WHEN** no hay ninguna herramienta publicada en inglés
- **THEN** el menú de las páginas en inglés no muestra "Tools"
