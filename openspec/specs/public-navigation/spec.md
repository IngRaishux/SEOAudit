# public-navigation Specification

## Purpose
Menú del sitio público de SEObab (landing, páginas de contenido y blog): qué enlaces muestra en escritorio y en móvil, cuándo aparece cada uno y la barra de acción fija de la landing en móvil.

## Requirements

### Requirement: Menú en las páginas públicas sin sesión
Las páginas públicas (`/`, `/en`, páginas de contenido y blog, en los dos idiomas) SHALL mostrar a un visitante sin sesión un menú con los enlaces de navegación del idioma de la ruta, el acceso "Iniciar sesión" como enlace de texto y el botón "Analizar gratis". Las páginas de la aplicación y las de autenticación MUST mantener su header actual.

#### Scenario: Visitante en la landing en español
- **WHEN** un visitante sin sesión abre `/` en un viewport de escritorio
- **THEN** el header muestra "Herramientas", el enlace de texto "Iniciar sesión" y el botón "Analizar gratis"
- **AND** no muestra el botón "Registrarse"

#### Scenario: Visitante en una página de contenido en inglés
- **WHEN** un visitante sin sesión abre una página de contenido bajo `/en/`
- **THEN** los textos del menú están en inglés y sus enlaces apuntan a rutas en inglés

#### Scenario: Página de la aplicación
- **WHEN** un usuario abre `/login` o `/dashboard`
- **THEN** no ve los enlaces de navegación del sitio público

### Requirement: Usuario con sesión en páginas públicas
En las páginas públicas, un usuario autenticado SHALL ver los mismos enlaces de navegación, pero los accesos de cuenta MUST ser los de la aplicación (organizaciones, ajustes, cerrar sesión) en lugar de "Iniciar sesión" y "Analizar gratis".

#### Scenario: Usuario autenticado abre la landing
- **WHEN** un usuario con sesión abre `/`
- **THEN** ve "Herramientas" en el menú
- **AND** ve sus accesos de la aplicación y no ve "Iniciar sesión"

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

### Requirement: Botón "Analizar gratis" del menú
El botón "Analizar gratis" del menú SHALL llevar al campo de URL del hero de la landing del idioma y dejarlo con el foco. Si las herramientas gratuitas están desactivadas, el botón MUST llevar a `/register` con el texto "Empezar gratis".

#### Scenario: Desde la landing
- **WHEN** un visitante en `/` pulsa "Analizar gratis" en el menú
- **THEN** la página se desplaza al hero y el campo de URL recibe el foco

#### Scenario: Desde otra página pública
- **WHEN** un visitante en `/blog` pulsa "Analizar gratis"
- **THEN** llega a la landing en español con el campo de URL del hero con el foco

#### Scenario: Herramientas apagadas
- **WHEN** las herramientas gratuitas están desactivadas
- **THEN** el botón del menú dice "Empezar gratis" y enlaza a `/register`

### Requirement: Menú plegable en móvil
Por debajo de `lg` sin sesión, o de `xl` con sesión, el header público SHALL sustituir los enlaces por un botón de menú operable con teclado que anuncia si está abierto. El menú MUST desplegar los enlaces, "Iniciar sesión" (sin sesión) y el selector de idioma si la página lo tiene. Sin sesión, bajo `sm` solo se ven el logo y el botón; entre `sm` y `lg`, también "Analizar gratis". El header MUST NOT desbordar en horizontal ni partirse en líneas, y un nombre de usuario largo MUST recortarse.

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

### Requirement: Barra de acción fija en móvil
En la landing (`/` y `/en`), por debajo del punto de corte `sm` y sin sesión, SHALL mostrarse una barra fija en la parte inferior con "Analizar gratis", que lleva al campo de URL del hero. La barra MUST NOT tapar contenido al final de la página y MUST ocultarse si las herramientas gratuitas están desactivadas.

#### Scenario: Visitante en móvil
- **WHEN** un visitante sin sesión desplaza la landing en un viewport de 360 px
- **THEN** la barra con "Analizar gratis" permanece visible en la parte inferior
- **AND** el pie de página se puede leer entero por encima de la barra

#### Scenario: Escritorio
- **WHEN** la landing se muestra en un viewport de escritorio
- **THEN** no aparece la barra inferior

#### Scenario: Herramientas apagadas
- **WHEN** las herramientas gratuitas están desactivadas
- **THEN** la barra inferior no aparece

### Requirement: Textos del menú traducidos
Todos los textos del menú y de la barra móvil, incluidas las etiquetas accesibles, SHALL salir del diccionario i18n y existir en español e inglés.

#### Scenario: Claves completas
- **WHEN** se comparan las claves de textos del menú en español e inglés
- **THEN** ambos idiomas tienen las mismas claves y ningún texto está vacío
