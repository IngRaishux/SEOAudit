# Spec Delta

## Purpose

Publica en el dominio principal contenido editorial escrito en MDX (páginas de contenido y artículos del blog) con su SEO técnico completo, para captar búsquedas orgánicas y llevar al visitante al analizador gratuito.

## ADDED Requirements

### Requirement: Rutas del contenido por tipo e idioma
Una página de contenido SHALL servirse en `/<slug>` (español) o `/en/<slug>` (inglés). Un artículo SHALL servirse en `/blog/<slug>` (español) o `/en/blog/<slug>` (inglés). Un slug sin contenido en ese idioma MUST responder 404. Un slug de página de contenido MUST NOT coincidir con una ruta existente de la aplicación ni con `blog`.

#### Scenario: Página de contenido
- **WHEN** un visitante abre `/auditoria-seo-gratis`
- **THEN** recibe la página con estado 200 y su contenido completo en el HTML del servidor

#### Scenario: Página de contenido en inglés
- **WHEN** existe una página de contenido en inglés con slug `free-seo-audit` y un visitante abre `/en/free-seo-audit`
- **THEN** recibe la página con estado 200

#### Scenario: Página en inglés inexistente
- **WHEN** un visitante abre `/en/auditoria-seo-gratis`, que solo existe en español
- **THEN** recibe una respuesta 404

#### Scenario: Artículo del blog
- **WHEN** un visitante abre `/blog/cuanto-cuesta-auditoria-seo-mexico`
- **THEN** recibe el artículo con estado 200

#### Scenario: Slug inexistente
- **WHEN** un visitante abre `/blog/no-existe` o `/pagina-que-no-existe`
- **THEN** recibe una respuesta 404

#### Scenario: Slug que choca con una ruta de la aplicación
- **WHEN** se añade una página de contenido con slug `dashboard`, `login`, `blog` u otra ruta reservada
- **THEN** la compilación falla con un error que nombra el archivo

### Requirement: Traducciones del contenido
Un contenido SHALL poder declarar como traducción otro contenido del mismo tipo en el otro idioma. La relación MUST ser recíproca y apuntar a un contenido existente; si no, la compilación MUST fallar. Una traducción en borrador MUST tratarse como inexistente donde el borrador no se publica.

#### Scenario: Traducción recíproca
- **WHEN** `/auditoria-seo-gratis` declara como traducción `/en/free-seo-audit` y esta declara la primera
- **THEN** la compilación pasa y ambas se consideran traducciones

#### Scenario: Traducción no recíproca
- **WHEN** un contenido declara una traducción que no lo declara a él
- **THEN** la compilación falla con un error que nombra los dos archivos

#### Scenario: Traducción de otro tipo
- **WHEN** una página de contenido declara como traducción un artículo del blog
- **THEN** la compilación falla

#### Scenario: Traducción en borrador
- **WHEN** la versión en inglés de un contenido está en borrador y se despliega a producción
- **THEN** la versión en español no declara alternativas hreflang

### Requirement: Metadatos obligatorios del contenido
Cada contenido SHALL declarar título, descripción y fecha de publicación, y MAY declarar fecha de actualización, canonical, autor y traducción. Su tipo, idioma y slug SHALL determinarse por la ubicación del archivo. Un contenido con metadatos ausentes, no válidos o que contradigan su ubicación MUST hacer fallar la compilación.

#### Scenario: Falta la descripción
- **WHEN** un archivo de contenido no declara descripción
- **THEN** la compilación falla con un error que nombra el archivo y el campo

#### Scenario: Fecha no válida
- **WHEN** la fecha de publicación no es una fecha ISO válida
- **THEN** la compilación falla

#### Scenario: Idioma contradictorio
- **WHEN** un archivo dentro de la carpeta de contenido en español declara idioma inglés
- **THEN** la compilación falla con un error que nombra el archivo

### Requirement: Publicar sin registrar
Añadir un archivo de contenido válido en su ubicación SHALL bastar para publicarlo en su ruta, en el sitemap, en `llms.txt`, en el índice del blog y en los enlaces del pie, sin modificar código ni listas.

#### Scenario: Artículo nuevo
- **WHEN** se añade un archivo de artículo válido en la carpeta del blog en español y se despliega
- **THEN** el artículo responde en `/blog/<slug>` y aparece en `/blog`, en `sitemap.xml` y en `llms.txt`

### Requirement: Borradores no publicados
Un contenido marcado como borrador MUST NOT servirse en producción ni aparecer en el sitemap, en `llms.txt`, en el índice del blog ni en los enlaces internos.

#### Scenario: Artículo en borrador
- **WHEN** el artículo de precios está marcado como borrador y se despliega a producción
- **THEN** su URL responde 404 y no aparece en `sitemap.xml` ni en `/blog`

### Requirement: Canonical del contenido
Cada contenido SHALL declarar como canonical su propia URL absoluta en el dominio principal, calculada a partir de su tipo, idioma y slug. Si el contenido declara una canonical explícita, MUST usarse esa.

#### Scenario: Canonical calculada
- **WHEN** un buscador lee `/auditoria-seo-wordpress`
- **THEN** encuentra `<link rel="canonical" href="https://seobab.com/auditoria-seo-wordpress">`

#### Scenario: Canonical explícita
- **WHEN** un artículo declara una canonical explícita
- **THEN** la etiqueta canonical usa ese valor

### Requirement: Título, descripción y Open Graph
Cada contenido SHALL publicar su título, su descripción y las etiquetas Open Graph (título, descripción, URL, tipo, nombre del sitio y locale del idioma). Los artículos MUST usar el tipo `article` con sus fechas de publicación y actualización.

#### Scenario: Metadatos de un artículo
- **WHEN** se comparte `/blog/cuanto-cuesta-auditoria-seo-mexico`
- **THEN** las etiquetas Open Graph indican tipo `article`, locale `es_MX`, el título y la descripción del artículo, y su fecha de publicación

### Requirement: Hreflang solo con traducción
Un contenido SHALL declarar alternativas hreflang solo cuando su traducción existe y está publicada; entonces ambas versiones MUST declararse mutuamente, junto con `x-default` hacia la versión en español. Un contenido sin traducción MUST NOT declarar alternativas.

#### Scenario: Contenido solo en español
- **WHEN** un buscador lee `/auditoria-seo-gratis`, que no tiene versión en inglés
- **THEN** la página no contiene etiquetas `hreflang`

#### Scenario: Artículo traducido
- **WHEN** existen `/blog/x` y `/en/blog/x-en` declarados como traducción uno del otro
- **THEN** cada uno declara `es`, `en` y `x-default` apuntando a ambas URLs

#### Scenario: Página de contenido traducida
- **WHEN** existen `/auditoria-seo-gratis` y `/en/free-seo-audit` declaradas como traducción una de la otra
- **THEN** cada una declara `es` → `/auditoria-seo-gratis`, `en` → `/en/free-seo-audit` y `x-default` → `/auditoria-seo-gratis`

### Requirement: Idioma fijado por la ruta
El idioma de una página de contenido o del blog SHALL ser el del contenido, sin importar la preferencia guardada ni la del navegador. El atributo `lang` del documento, los textos de la interfaz y el analizador incrustado MUST salir en ese idioma.

#### Scenario: Visitante con preferencia en inglés
- **WHEN** un visitante que antes navegó en `/en` abre `/auditoria-seo-gratis`
- **THEN** el documento tiene `lang="es"` y la interfaz y el analizador están en español

#### Scenario: Visitante con preferencia en español
- **WHEN** un visitante con preferencia guardada en español abre una página de contenido en `/en/<slug>` o un artículo en `/en/blog/<slug>`
- **THEN** el documento tiene `lang="en"` y la interfaz y el analizador están en inglés

### Requirement: Contenido en el sitemap
`sitemap.xml` SHALL incluir cada contenido publicado con su URL canónica y su fecha de última modificación (actualización o, si no hay, publicación), además del índice del blog de cada idioma que tenga artículos. Las alternativas por idioma MUST declararse solo cuando existe la traducción.

#### Scenario: Sitemap tras publicar
- **WHEN** se despliega con tres contenidos publicados en español
- **THEN** `sitemap.xml` contiene `/`, `/en`, `/auditoria-seo-gratis`, `/auditoria-seo-wordpress`, `/blog` y `/blog/cuanto-cuesta-auditoria-seo-mexico`
- **AND** las entradas de contenido no declaran alternativas en inglés

#### Scenario: Blog sin artículos en inglés
- **WHEN** no hay artículos publicados en inglés
- **THEN** `/en/blog` no aparece en el sitemap

### Requirement: Contenido rastreable
Todo contenido publicado SHALL estar permitido en `robots.txt` para los buscadores y para los crawlers de IA declarados, y MUST NOT llevar la directiva `noindex`.

#### Scenario: robots.txt
- **WHEN** un crawler lee `robots.txt`
- **THEN** ninguna regla `Disallow` cubre `/blog`, `/en/blog` ni las páginas de contenido

### Requirement: Contenido en llms.txt
`llms.txt` SHALL listar cada contenido publicado con su título, su URL canónica y su descripción, en una sección propia.

#### Scenario: llms.txt tras publicar
- **WHEN** un crawler lee `/llms.txt`
- **THEN** encuentra enlaces a las tres URLs del contenido con su descripción

### Requirement: Datos estructurados del contenido
Cada página de contenido SHALL publicar JSON-LD de tipo `WebPage` y cada artículo de tipo `Article` (titular, descripción, fechas, idioma, autor y editor). Ambos MUST enlazarse por `@id` a la `Organization` y al `WebSite` del sitio, e incluir un `BreadcrumbList`.

#### Scenario: JSON-LD de un artículo
- **WHEN** un buscador lee el artículo de precios
- **THEN** encuentra un `Article` con `datePublished`, `inLanguage` `es` y `publisher` apuntando al `@id` de la organización
- **AND** un `BreadcrumbList` Inicio > Blog > artículo

### Requirement: Índice del blog
`/blog` SHALL listar los artículos publicados en español, del más reciente al más antiguo, con título, descripción, fecha y enlace. `/en/blog` SHALL hacer lo mismo con los artículos en inglés y MUST responder 404 mientras no haya ninguno.

#### Scenario: Índice con un artículo
- **WHEN** un visitante abre `/blog`
- **THEN** ve el artículo de precios con su título, descripción, fecha y enlace

#### Scenario: Blog en inglés vacío
- **WHEN** un visitante abre `/en/blog` sin artículos en inglés
- **THEN** recibe una respuesta 404

### Requirement: Analizador gratuito incrustado
Un contenido SHALL poder incrustar el analizador gratuito. El analizador incrustado MUST compartir cupo, verificación anti-bots y textos con el de la landing, y MUST mostrar el mensaje de "no disponible" cuando las herramientas gratuitas están desactivadas.

#### Scenario: Auditar desde la página pilar
- **WHEN** un visitante en `/auditoria-seo-gratis` introduce su URL y lanza el análisis
- **THEN** ve el progreso y los resultados en la misma página
- **AND** el cupo descontado es el mismo que verá en la sección `#free-tools` de la home

#### Scenario: Herramientas desactivadas
- **WHEN** las herramientas gratuitas están desactivadas
- **THEN** el contenido se sigue mostrando y el bloque del analizador invita a crear una cuenta sin formulario

### Requirement: Enlaces internos hacia el contenido
El pie de la landing y de las páginas de contenido SHALL enlazar a las páginas de contenido publicadas y al índice del blog del idioma correspondiente. Cada contenido de esta fase MUST enlazar a la página pilar `/auditoria-seo-gratis`, salvo la propia página pilar.

#### Scenario: Pie de la home
- **WHEN** un visitante o un crawler lee `/`
- **THEN** el pie contiene enlaces a `/auditoria-seo-gratis`, `/auditoria-seo-wordpress` y `/blog`

### Requirement: Contenido de la fase para México
La fase SHALL publicar tres contenidos solo en español (sin versiones en inglés) orientados a México: la página pilar de auditoría gratuita (qué revisa, cupo de 20 páginas al día y analizador al final), la página de auditoría WordPress (sitemaps de Yoast, Rank Math y WordPress nativo, canonicals, archivos duplicados) y el artículo de precios en MXN.

#### Scenario: Página pilar
- **WHEN** un visitante lee `/auditoria-seo-gratis`
- **THEN** encuentra qué revisa la herramienta, que el cupo gratuito es de 20 páginas al día y, al final, el analizador

#### Scenario: Promesas de la página WordPress
- **WHEN** un visitante lee `/auditoria-seo-wordpress`
- **THEN** cada comprobación que la página promete corresponde a un comportamiento de la capacidad `wordpress-audit`

### Requirement: Precios del artículo con fuentes
El artículo de precios SHALL expresar rangos en pesos mexicanos, indicar si incluyen IVA, citar las fuentes de cada rango y mostrar su fecha de actualización. MUST permanecer en borrador hasta que una persona revise y apruebe los rangos.

#### Scenario: Rango sin fuente
- **WHEN** un rango de precio no tiene fuente citada
- **THEN** el artículo no se publica

#### Scenario: Fecha visible
- **WHEN** un visitante lee el artículo publicado
- **THEN** ve la fecha de la última actualización de los precios
