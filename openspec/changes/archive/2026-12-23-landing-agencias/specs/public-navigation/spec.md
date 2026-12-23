## MODIFIED Requirements

### Requirement: Enlaces que solo aparecen si su destino existe
Cada enlace del menú SHALL mostrarse solo cuando su destino existe en el idioma de la ruta. "Herramientas" MUST apuntar a la sección `#free-tools` de la landing del idioma, "Planes" a su sección `#plans` y "Para agencias" ("For agencies") a la página de agencias del idioma (`/agencias` o `/en/agencies`). "Blog" MUST aparecer solo si hay al menos un artículo publicado en ese idioma. El menú MUST NOT mostrar enlaces a páginas que no existen.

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

#### Scenario: Para agencias en cada idioma
- **WHEN** un visitante abre `/` y elige "Para agencias"
- **THEN** llega a `/agencias`
- **AND** desde `/en` el enlace "For agencies" lleva a `/en/agencies`

#### Scenario: Orden de los enlaces
- **WHEN** hay artículos publicados y un visitante abre `/`
- **THEN** el menú muestra "Herramientas", "Planes", "Para agencias" y "Blog", en ese orden

#### Scenario: Página aún no creada
- **WHEN** una sección planificada, como el índice de herramientas gratis, todavía no tiene página
- **THEN** el menú no muestra un enlace a ella

### Requirement: Menú plegable en móvil
Por debajo del punto de corte `lg` sin sesión, o `xl` con sesión, el header público SHALL sustituir los enlaces de navegación por un botón de menú. El botón MUST desplegar los enlaces de navegación, "Iniciar sesión" (sin sesión) y el selector de idioma (si la página lo tiene), y MUST ser operable con teclado y anunciar si está abierto o cerrado. Sin sesión, por debajo de `sm` el header MUST mostrar solo el logo y el botón de menú, y entre `sm` y `lg` MUST mostrar también "Analizar gratis". El header MUST NOT provocar desplazamiento horizontal ni partir el menú en varias líneas, y un nombre de usuario largo MUST recortarse.

#### Scenario: Abrir el menú en móvil
- **WHEN** un visitante en un viewport de 360 px pulsa el botón de menú
- **THEN** ve los enlaces de navegación e "Iniciar sesión"
- **AND** la página no tiene desplazamiento horizontal

#### Scenario: Tableta
- **WHEN** un visitante sin sesión abre `/` en un viewport de 768 px
- **THEN** el header muestra el logo, "Analizar gratis" y el botón de menú, sin cortarse
- **AND** los enlaces de navegación están dentro del menú plegable

#### Scenario: Usuario con sesión y nombre largo
- **WHEN** un usuario autenticado con un nombre de 50 caracteres abre `/agencias` entre 1024 y 1280 px
- **THEN** el header ocupa una sola línea y el nombre no pisa otros elementos

#### Scenario: Teclado
- **WHEN** el visitante llega al botón de menú con Tab y pulsa Enter
- **THEN** el menú se abre, el botón indica que está expandido y los enlaces se pueden recorrer con Tab
