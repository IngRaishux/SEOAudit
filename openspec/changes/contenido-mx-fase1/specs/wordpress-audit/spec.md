# Spec Delta

## Purpose

Añade al analizador gratuito comprobaciones pensadas para sitios WordPress: plataforma y plugin SEO, sitemap usado, canonicals y páginas de archivo que duplican contenido, para que la página de auditoría WordPress prometa solo lo que el producto hace.

## ADDED Requirements

### Requirement: Detección de WordPress
El análisis SHALL indicar si el sitio usa WordPress a partir de señales públicas de sus páginas (etiqueta generator, rutas `wp-content`/`wp-includes`, enlace a la API REST de WordPress o sitemap nativo). Sin señales, MUST indicar que no se detectó WordPress, sin afirmar que no lo use.

#### Scenario: Sitio WordPress
- **WHEN** las páginas rastreadas cargan recursos desde `/wp-content/`
- **THEN** el resumen del análisis indica que el sitio usa WordPress

#### Scenario: Sitio sin señales
- **WHEN** ninguna página rastreada tiene señales de WordPress
- **THEN** el resumen indica "WordPress no detectado" y no muestra comprobaciones exclusivas de WordPress

### Requirement: Detección del plugin SEO
En un sitio WordPress, el análisis SHALL indicar si usa Yoast SEO o Rank Math a partir de las marcas que esos plugins dejan en el HTML o en el sitemap. Si no encuentra ninguna, MUST indicar que no se detectó un plugin SEO conocido.

#### Scenario: Yoast SEO
- **WHEN** el HTML de las páginas contiene la marca de Yoast SEO
- **THEN** el resumen indica "Yoast SEO"

#### Scenario: Ningún plugin conocido
- **WHEN** el sitio es WordPress sin marcas de Yoast SEO ni de Rank Math
- **THEN** el resumen indica que no se detectó un plugin SEO conocido

### Requirement: Sitemap usado en el resumen
El resumen del análisis SHALL mostrar la URL del sitemap usado y su fuente (Yoast SEO, Rank Math, WordPress nativo, `robots.txt` o ruta genérica).

#### Scenario: Sitemap nativo
- **WHEN** el análisis usó `/wp-sitemap.xml`
- **THEN** el resumen muestra esa URL y la fuente "WordPress nativo"

### Requirement: Revisión de la canonical
Cada página del análisis SHALL mostrar su canonical y MUST marcar un problema si no tiene canonical, si apunta a otro host o si apunta a otra URL del sitio. Las URLs se comparan sin distinguir mayúsculas en el host, la barra final ni el fragmento.

#### Scenario: Sin canonical
- **WHEN** una página no declara `<link rel="canonical">`
- **THEN** la página muestra el problema "sin canonical"

#### Scenario: Canonical a otra URL
- **WHEN** `https://ejemplo.com/a/` declara como canonical `https://ejemplo.com/b/`
- **THEN** la página muestra el problema "canonical apunta a otra URL" con la URL de destino

#### Scenario: Canonical a otro dominio
- **WHEN** la canonical apunta a otro host
- **THEN** la página muestra el problema "canonical a otro dominio"

#### Scenario: Canonical equivalente
- **WHEN** `https://ejemplo.com/a` declara como canonical `https://EJEMPLO.com/a/`
- **THEN** no se marca ningún problema de canonical

### Requirement: Páginas de archivo como posible duplicado
En un sitio WordPress, el análisis SHALL marcar como "posible duplicado" las páginas de archivo de categoría, etiqueta, autor, fecha y paginación, salvo que tengan `noindex` o una canonical a otra URL.

#### Scenario: Archivo de etiqueta indexable
- **WHEN** el sitemap incluye `https://ejemplo.com/tag/seo/` sin `noindex` y con canonical a sí misma
- **THEN** la página se marca como "posible duplicado: archivo de etiqueta"

#### Scenario: Archivo con noindex
- **WHEN** `https://ejemplo.com/author/ana/` tiene `<meta name="robots" content="noindex">`
- **THEN** la página no se marca como posible duplicado

#### Scenario: Paginación
- **WHEN** se rastrea `https://ejemplo.com/blog/page/2/` indexable
- **THEN** la página se marca como "posible duplicado: paginación"

#### Scenario: Sitio no WordPress
- **WHEN** un sitio sin WordPress detectado tiene una URL `/tag/x/`
- **THEN** no se marca como archivo duplicado

### Requirement: Comprobaciones dentro del cupo
Las comprobaciones WordPress MUST hacerse con las páginas ya rastreadas y el sitemap ya descargado, sin peticiones que cuenten para el cupo diario, y MUST respetar la restricción de mismo host.

#### Scenario: Cupo sin cambios
- **WHEN** un visitante con 20 páginas de cupo analiza un sitio WordPress de 10 páginas
- **THEN** le quedan 10 páginas, igual que en un sitio no WordPress del mismo tamaño

### Requirement: Textos de las comprobaciones en el idioma de la página
El resumen y los nuevos problemas SHALL mostrarse en el idioma de la página donde está el analizador, con una breve explicación de por qué importa cada problema.

#### Scenario: Analizador en español
- **WHEN** el analizador de `/auditoria-seo-wordpress` marca un archivo duplicado
- **THEN** el problema y su explicación están en español
