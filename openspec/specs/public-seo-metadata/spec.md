# public-seo-metadata Specification

## Purpose
Metadatos públicos de SEObab para buscadores y redes: imagen Open Graph y tarjeta de X, una sola forma de la URL de la portada, JSON-LD de la organización con su contacto, FAQPage de las páginas con preguntas frecuentes y robots.txt.

## Requirements

### Requirement: Imagen para redes en las páginas públicas
Cada página pública SHALL declarar `og:image` con una imagen PNG de 1200×630 y su texto alternativo (`og:image:alt`). Las landings (`/`, `/en`) y la página de agencias (`/agencias`, `/en/agencies`) MUST tener una imagen propia con un titular en su idioma, la marca SEObab y los colores del tema del sitio. Las demás páginas públicas MUST usar la imagen de la landing de su idioma. Todas las páginas públicas MUST declarar `twitter:card` con el valor `summary_large_image`.

#### Scenario: Imagen de la landing en español
- **WHEN** se solicita `/`
- **THEN** el HTML incluye `og:image` hacia una imagen de 1200×630 con el titular en español, `og:image:alt` y `twitter:card` = `summary_large_image`

#### Scenario: Imagen propia de la página de agencias
- **WHEN** se solicita `/en/agencies`
- **THEN** `og:image` apunta a una imagen distinta a la de `/en`, con un titular en inglés dirigido a agencias

#### Scenario: Página de contenido sin imagen propia
- **WHEN** se solicita una página de contenido publicada en inglés
- **THEN** `og:image` apunta a la imagen de la landing en inglés

#### Scenario: La imagen se puede descargar
- **WHEN** un cliente sin sesión solicita la URL de `og:image` de cualquier página pública
- **THEN** recibe un PNG de 1200×630 con estado 200

### Requirement: Imagen para redes en la página 404
La página 404 SHALL declarar `og:image` y `og:image:alt` con la imagen de la landing en el idioma de la URL, y MUST llevar `noindex`.

#### Scenario: Página que no existe en inglés
- **WHEN** se solicita una URL inexistente bajo `/en`, con cualquier cookie de idioma
- **THEN** la respuesta es 404 con `noindex`, y `og:image` y `og:image:alt` son los de la landing en inglés

### Requirement: Una sola forma de la URL de la portada
La URL absoluta de la portada en español SHALL escribirse sin barra final (`https://seobab.com`) en la canonical, `og:url`, hreflang, `sitemap.xml`, el JSON-LD y `llms.txt`. Las demás URLs públicas MUST escribirse sin barra final en todos esos lugares.

#### Scenario: Sitemap
- **WHEN** se solicita `/sitemap.xml`
- **THEN** la portada aparece como `https://seobab.com` y no aparece `https://seobab.com/`

#### Scenario: JSON-LD de la landing
- **WHEN** se lee el JSON-LD de `/`
- **THEN** la `url` de `Organization`, `WebSite`, `WebPage` y `SoftwareApplication` que apunta a la portada es `https://seobab.com`

#### Scenario: Coincidencia con la canonical
- **WHEN** se compara la canonical de `/` con su entrada en el sitemap y en `llms.txt`
- **THEN** las tres URLs son idénticas

### Requirement: Contacto de la organización en el JSON-LD
El nodo `Organization` del JSON-LD de las páginas públicas SHALL declarar `logo` con la URL absoluta del logo de la marca y un `contactPoint` con `contactType` de atención al cliente, el correo de contacto público, los idiomas `es` y `en` y la URL de la página de contacto del idioma de la página. MUST NOT declarar `sameAs`, `offers`, precios ni `aggregateRating`.

#### Scenario: Contacto en la landing en inglés
- **WHEN** se lee el JSON-LD de `/en`
- **THEN** `Organization.contactPoint` incluye `contactus@seobab.com`, `availableLanguage` con `es` y `en` y la URL de `/en/contact`

#### Scenario: Sin datos inventados
- **WHEN** se lee el JSON-LD de cualquier página pública
- **THEN** no contiene `sameAs`, `offers`, `price` ni `aggregateRating`

### Requirement: Preguntas frecuentes en el JSON-LD
La landing y la página de agencias SHALL incluir en su JSON-LD un nodo `FAQPage` cuyas preguntas y respuestas MUST coincidir con las que muestra la página en ese idioma, con los textos ya resueltos (sin marcadores como `{{editor}}`).

#### Scenario: FAQ de la landing
- **WHEN** se lee el JSON-LD de `/`
- **THEN** contiene un `FAQPage` con una `Question` por cada pregunta visible y su `acceptedAnswer` con el mismo texto

#### Scenario: FAQ de agencias con roles
- **WHEN** se lee el JSON-LD de `/agencias`
- **THEN** la respuesta sobre invitar al equipo nombra los roles como se ven en la página y no contiene `{{`

### Requirement: robots.txt sin Host
`robots.txt` SHALL mantener las reglas de acceso y la URL del sitemap, y MUST NOT incluir la directiva `Host`.

#### Scenario: robots.txt
- **WHEN** se solicita `/robots.txt`
- **THEN** contiene `Sitemap: https://seobab.com/sitemap.xml` y ninguna línea `Host:`
