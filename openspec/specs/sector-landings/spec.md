# sector-landings Specification

## Purpose
Publicar landings por sector (hoteles, clínicas, restaurantes y tiendas en línea) en español e inglés, con promesas que correspondan a lo que SEObab revisa y bloques de código legibles en móvil.

## Requirements

### Requirement: Landings por sector en los dos idiomas
El sitio SHALL publicar cuatro landings por sector como páginas de contenido indexables, cada una con su traducción declarada: hoteles (`/seo-para-hoteles`, `/en/seo-for-hotels`), clínicas y consultorios (`/seo-para-clinicas-y-consultorios`, `/en/seo-for-clinics`), restaurantes (`/seo-para-restaurantes`, `/en/seo-for-restaurants`) y tiendas en línea (`/seo-para-tiendas-en-linea`, `/en/seo-for-online-stores`).

#### Scenario: Página en español
- **WHEN** un visitante sin sesión abre `/seo-para-restaurantes`
- **THEN** ve la landing de restaurantes en español

#### Scenario: Hreflang recíproco
- **WHEN** se solicita `/en/seo-for-hotels`
- **THEN** su HTML declara la alternativa `es` hacia `/seo-para-hoteles`, y la página en español declara la alternativa `en` de vuelta

#### Scenario: Sitemap
- **WHEN** se solicita `/sitemap.xml`
- **THEN** incluye las ocho landings de sector

### Requirement: Estructura de cada landing de sector
Cada landing de sector SHALL incluir, en este orden: los problemas SEO típicos del sector, qué detecta SEObab, un ejemplo de JSON-LD del tipo del sector, preguntas frecuentes y el analizador gratuito incrustado en el idioma de la página. MUST NOT incluir testimonios.

#### Scenario: Ejemplo de JSON-LD
- **WHEN** un visitante abre `/seo-para-clinicas-y-consultorios`
- **THEN** ve un bloque de código con un JSON-LD de ejemplo de tipo `MedicalClinic`

#### Scenario: Analizador incrustado
- **WHEN** un visitante escribe su URL en el analizador de `/en/seo-for-online-stores`
- **THEN** se lanza el análisis gratuito con los textos en inglés

### Requirement: Promesas ciertas en las landings de sector
Las landings de sector SHALL distinguir lo que revisa el análisis gratuito (estado HTTP, title, description, H1 y canonicals) de lo que revisa el panel con una cuenta gratis (datos estructurados por tipo de negocio). MUST NOT prometer revisiones que el producto no hace, como el schema de producto o el renderizado de JavaScript en el análisis gratuito.

#### Scenario: Tiendas en línea
- **WHEN** un visitante lee `/seo-para-tiendas-en-linea`
- **THEN** la página no afirma que SEObab revise el schema `Product` u `Offer`

### Requirement: Bloques de código en el contenido
Los bloques de código y el código en línea del contenido MDX SHALL mostrarse con los estilos del tema, con fuente monoespaciada y desplazamiento horizontal si no caben, sin desbordar la página en móvil.

#### Scenario: JSON-LD en móvil
- **WHEN** un visitante abre una landing de sector en una pantalla de 375 px
- **THEN** el bloque de JSON-LD se desplaza dentro de su caja y la página no tiene scroll horizontal
