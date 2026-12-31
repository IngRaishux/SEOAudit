# seo-tools-pages Specification

## Purpose
Publicar el índice y las páginas de herramientas gratis en español e inglés, con su texto MDX, los enlaces entre herramientas, la llamada a la auditoría y su presencia en sitemap, llms.txt y hreflang.

## Requirements

### Requirement: Índice de herramientas en los dos idiomas
El sitio SHALL publicar un índice de herramientas en `/herramientas` (español) y `/en/tools` (inglés), públicos y sin sesión. Cada índice MUST listar con su título y enlace todas las herramientas publicadas en su idioma.

#### Scenario: Índice en español
- **WHEN** un visitante sin sesión abre `/herramientas`
- **THEN** ve el título del índice y un enlace a cada herramienta publicada en español

#### Scenario: Índice en inglés
- **WHEN** un visitante abre `/en/tools`
- **THEN** ve los enlaces a las herramientas publicadas en inglés, con rutas bajo `/en/tools/`

### Requirement: Página de cada herramienta
Cada herramienta SHALL tener su página en `/herramientas/<slug>` y `/en/tools/<slug>`. La página MUST mostrar, en este orden: el título, la herramienta interactiva, el texto de la herramienta escrito en MDX, enlaces a las demás herramientas del idioma y la llamada a la auditoría completa gratis. Un slug que no existe MUST responder 404.

#### Scenario: Orden de la página
- **WHEN** un visitante abre `/herramientas/simulador-serp`
- **THEN** ve el título, el simulador, el texto, los enlaces a las otras herramientas y la llamada a la auditoría, en ese orden

#### Scenario: Slug inexistente
- **WHEN** un visitante abre `/herramientas/no-existe`
- **THEN** recibe un 404

### Requirement: Contenido MDX de las herramientas
El texto de cada herramienta SHALL salir de un archivo MDX por idioma con el mismo frontmatter que el resto del contenido y un campo que indica qué herramienta interactiva se muestra. El build MUST fallar si ese campo no corresponde a una herramienta conocida. Los borradores MUST NOT publicarse en producción.

#### Scenario: Herramienta desconocida
- **WHEN** un archivo MDX de herramientas declara una herramienta que no existe
- **THEN** el build falla con un mensaje que nombra el archivo

#### Scenario: Borrador
- **WHEN** el MDX de una herramienta tiene `draft: true`
- **THEN** en producción su página responde 404 y no aparece en el índice, el sitemap ni el `llms.txt`

### Requirement: Llamada a la auditoría completa
Cada página de herramienta SHALL terminar con una llamada a la auditoría completa gratis que lleva al analizador de la landing del idioma. Un usuario con sesión MUST ver en su lugar un acceso a su panel.

#### Scenario: Visitante sin sesión
- **WHEN** un visitante sin sesión pulsa la llamada en `/en/tools/robots-txt-generator`
- **THEN** llega al analizador de `/en`

#### Scenario: Usuario con sesión
- **WHEN** un usuario autenticado abre una página de herramienta
- **THEN** la llamada final lleva a su panel

### Requirement: Herramientas en sitemap, llms.txt y hreflang
El índice y las páginas de herramientas publicadas SHALL aparecer en `sitemap.xml` y en el `llms.txt` del sitio. Cuando una herramienta existe en los dos idiomas, sus páginas MUST declarar hreflang recíproco (`es`, `en` y `x-default` hacia la versión en español), y su canonical MUST ser su propia URL absoluta.

#### Scenario: Sitemap
- **WHEN** se solicita `/sitemap.xml`
- **THEN** incluye `/herramientas`, `/en/tools` y cada página de herramienta publicada, con sus alternativas de idioma

#### Scenario: Hreflang de una herramienta traducida
- **WHEN** se solicita `/herramientas/generador-llms-txt`
- **THEN** su HTML declara la alternativa `en` hacia `/en/tools/llms-txt-generator` y la página en inglés declara la alternativa `es` de vuelta

### Requirement: Rutas de herramientas reservadas
Los segmentos `herramientas` y `tools` SHALL estar reservados: ninguna página de contenido ni artículo MUST poder usarlos como slug.

#### Scenario: Slug reservado
- **WHEN** se crea una página de contenido con el slug `herramientas`
- **THEN** el build falla indicando que el slug está reservado
