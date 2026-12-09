# Spec Delta

## Purpose

Define cómo el crawler localiza el sitemap de un sitio, incluidos los generados por WordPress y sus plugins SEO, y qué informa sobre el sitemap encontrado.

## ADDED Requirements

### Requirement: Rutas candidatas del sitemap
El crawler SHALL buscar el sitemap en rutas candidatas conocidas, que MUST incluir `/sitemap_index.xml` (Yoast SEO, Rank Math), `/wp-sitemap.xml` (WordPress nativo) y las rutas que ya se usaban, antes de recurrir a `robots.txt`.

#### Scenario: Sitio con Yoast SEO o Rank Math
- **WHEN** un sitio publica su sitemap solo en `/sitemap_index.xml` y su `robots.txt` no lo declara
- **THEN** el crawler encuentra ese sitemap y rastrea sus URLs

#### Scenario: WordPress nativo
- **WHEN** un sitio publica su sitemap solo en `/wp-sitemap.xml` y su `robots.txt` no lo declara
- **THEN** el crawler encuentra ese sitemap

#### Scenario: Sitio sin cambios
- **WHEN** un sitio que antes se rastreaba publica su sitemap en `/sitemap.xml`
- **THEN** el crawler sigue encontrando ese sitemap

### Requirement: URL real del sitemap tras redirecciones
Cuando una ruta candidata redirige, el crawler SHALL usar e informar la URL final de la redirección como URL del sitemap. Con la opción de mismo host activa, una redirección a otro host MUST tratarse como sitemap no encontrado en esa ruta.

#### Scenario: Redirección de WordPress
- **WHEN** `/sitemap.xml` redirige a `/wp-sitemap.xml`
- **THEN** la URL del sitemap informada es `/wp-sitemap.xml`

#### Scenario: Redirección a otro host en modo gratuito
- **WHEN** en el análisis gratuito `/sitemap.xml` redirige a otro dominio
- **THEN** esa ruta se descarta y se prueba la siguiente candidata

### Requirement: Varias declaraciones en robots.txt
Si ninguna ruta candidata existe, el crawler SHALL leer todas las líneas `Sitemap:` de `robots.txt` y usar la primera que exista y cumpla el filtro de host. Una que no lo cumpla o no responda MUST saltarse sin abortar.

#### Scenario: Primera declaración de otro dominio
- **WHEN** `robots.txt` declara primero un sitemap de un CDN externo y después uno del propio sitio, y el análisis exige mismo host
- **THEN** el crawler usa el sitemap del propio sitio

#### Scenario: Primera declaración rota
- **WHEN** la primera línea `Sitemap:` apunta a una URL que responde 404 y la segunda a una válida
- **THEN** el crawler usa la segunda

### Requirement: Fuente del sitemap encontrado
El resultado del rastreo SHALL indicar la URL del sitemap usado y su fuente: Yoast SEO, Rank Math, WordPress nativo, declarado en `robots.txt` o ruta genérica. La fuente MUST deducirse de la ruta final y, para `/sitemap_index.xml`, de las marcas del propio sitemap o de la página.

#### Scenario: Sitemap de Rank Math
- **WHEN** el sitemap encontrado es `/sitemap_index.xml` y contiene la marca de Rank Math
- **THEN** la fuente informada es Rank Math

#### Scenario: Fuente sin marcas
- **WHEN** el sitemap es `/sitemap_index.xml` sin marcas de ningún plugin
- **THEN** la fuente informada es ruta genérica

### Requirement: Sin sitemap
Si no se encuentra sitemap en ninguna ruta candidata ni en `robots.txt`, el crawler SHALL informar que no hay sitemap y no rastrear nada, como hasta ahora.

#### Scenario: Sitio sin sitemap
- **WHEN** ninguna candidata existe y `robots.txt` no declara sitemaps válidos
- **THEN** el rastreo termina con el error de sitemap no encontrado y sin páginas
