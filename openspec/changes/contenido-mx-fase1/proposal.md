# Proposal

## Why

Hoy seobab.com solo tiene dos páginas indexables (`/` y `/en`), así que no puede posicionar para las búsquedas con las que un negocio mexicano llega a una herramienta como esta: "auditoría SEO gratis", "auditoría SEO WordPress" o "cuánto cuesta una auditoría SEO". Esta primera fase de un plan de contenido para México crea tres páginas para esas intenciones, todas en el dominio principal para concentrar la autoridad, y deja montado el flujo de publicación en MDX que usarán las fases siguientes. La página de WordPress solo tiene sentido si el producto hace lo que promete, así que la fase incluye la detección que hoy falta.

## What Changes

- **Contenido en MDX dentro del repositorio** (`seoaudit/apps/web/content/`). Hay dos tipos, cada uno con ruta en los dos idiomas:
  - **páginas de contenido** en `/<slug>` (español) y `/en/<slug>` (inglés);
  - **artículos del blog** en `/blog/<slug>` (español) y `/en/blog/<slug>` (inglés).

  Cada archivo declara sus metadatos (título, descripción, fechas, idioma, una canonical opcional y su traducción), que se validan al compilar. Publicar requiere un commit y un deploy en Vercel.
- **Infraestructura bilingüe lista, contenido solo en español.** Las rutas en inglés, el emparejamiento de traducciones (con hreflang recíproco cuando existen las dos versiones) y el idioma por ruta quedan implementados y probados. En esta fase no se publica contenido en inglés: publicar una traducción en la siguiente fase será añadir un archivo MDX, sin tocar rutas, middleware ni listas.
- **Tres contenidos para México**:
  - `/auditoria-seo-gratis`: página pilar con intención transaccional. Explica qué se revisa y el cupo gratuito (20 páginas al día), y termina con el analizador gratuito incrustado.
  - `/auditoria-seo-wordpress`: página para el nicho WordPress. Explica qué se detecta (sitemaps de Yoast, Rank Math y WordPress nativo, canonicals, páginas de archivo duplicadas), con el analizador incrustado.
  - `/blog/cuanto-cuesta-auditoria-seo-mexico`: artículo para quien compara precios. Da rangos en pesos con fuentes, explica qué incluye cada nivel y presenta la auditoría gratuita como punto de partida. No se publica sin revisión humana de los precios.
- **Blog**: índice `/blog` con la lista de artículos en español.
- **SEO técnico a partir del mismo índice de contenido**:
  - metadatos con la canonical calculada a partir del slug;
  - hreflang solo cuando existe la traducción;
  - entradas en `sitemap.xml` y en `llms.txt`;
  - JSON-LD (`WebPage` o `Article`) enlazado a la `Organization` que ya existe.

  `robots.ts` no cambia: el contenido es público y no entra en `PRIVATE_PATHS`.
- **El idioma lo fija la ruta del contenido**: `<html lang>`, la interfaz y el analizador salen en el idioma del contenido, aunque el visitante tenga guardada otra preferencia.
- **El analizador gratuito se puede incrustar** fuera de la home, compartiendo cupo, verificación anti-bots y textos con la sección `#free-tools`.
- **Más formas de descubrir el sitemap**: el crawler prueba también `/sitemap_index.xml` (Yoast, Rank Math) y `/wp-sitemap.xml` (WordPress nativo), sigue redirecciones para saber la URL real del sitemap y lee todas las líneas `Sitemap:` de `robots.txt`.
- **Auditoría WordPress en el analizador gratuito**:
  - detecta si el sitio es WordPress y si usa Yoast SEO o Rank Math;
  - indica qué sitemap se usó y de qué origen viene;
  - revisa la canonical de cada página (ausente, apunta a otra URL o a otro host);
  - marca como posible duplicado las URLs de archivo: categoría, etiqueta, autor, fecha y paginación.
- **Enlaces internos**: el pie de la landing enlaza a las páginas de contenido y al blog. Los contenidos enlazan a la página pilar.

**Fuera de alcance**:
- contenido en inglés. Las versiones en inglés necesitan su propia investigación de palabras clave para un mercado más competido, así que van en una fase posterior; esta fase solo deja lista la infraestructura;
- CMS o editor visual;
- comentarios, búsqueda, categorías o feed RSS del blog;
- imágenes OG generadas por artículo;
- cambiar el cupo gratuito;
- detección de otros CMS o plugins (All in One SEO, SEOPress);
- llevar las nuevas comprobaciones al rastreo de usuarios con cuenta.

## Capabilities

### New Capabilities
- `public-content`: páginas de contenido y blog escritos en MDX. Cubre las rutas por idioma, las traducciones, metadatos, canonical, hreflang, sitemap, `llms.txt`, JSON-LD y el analizador gratuito incrustado.
- `sitemap-discovery`: cómo el crawler localiza el sitemap de un sitio. Cubre rutas candidatas, redirecciones, `robots.txt` con varias declaraciones y la fuente del sitemap encontrado.
- `wordpress-audit`: comprobaciones del analizador gratuito orientadas a WordPress. Cubre la detección de la plataforma y del plugin SEO, la revisión de la canonical y las páginas de archivo como posibles duplicados.

### Modified Capabilities
<!--
`openspec/specs/` está vacío: las capacidades relacionadas (`free-tools`, `hreflang-alternates`, `geo-schema-and-llms`) viven en cambios sin archivar, así que no se pueden escribir deltas MODIFIED.
- `free-tools` (requisito "Resultados por página"): el resultado añade la canonical, los nuevos problemas y el resumen del sitio. Estos requisitos se recogen en `wordpress-audit` y hay que fusionarlos al archivar.
- Lo mismo con el requisito de sitemap de `geo-schema-and-llms` / `hreflang-alternates`: las nuevas entradas se recogen en `public-content`.
-->

## Impact

- **Nuevas rutas públicas** en `seoaudit/apps/web/app/`: `[slug]` y `en/[slug]` (páginas de contenido), `blog/`, `blog/[slug]`, `en/blog/` y `en/blog/[slug]`. Todas se generan de forma estática a partir del índice de contenido. `middleware.ts` no las protege.
- **Nueva dependencia**: content-collections (`@content-collections/core`, `@content-collections/next`, `@content-collections/mdx`), elegido porque el blog va a crecer. Cambia `next.config.ts` (`withContentCollections`), y se añaden `content-collections.ts`, el alias `content-collections` en `tsconfig.json` y `.content-collections/` en `.gitignore`. Plan B si no es compatible con Next 16 + Turbopack: Velite.
- **Nuevo módulo** `seoaudit/apps/web/lib/content/`, con tests: API de contenido sobre las colecciones, validaciones de conjunto (slugs, rutas reservadas, traducciones) y rutas.
- **Publicar no requiere tocar código**: un archivo `.mdx` nuevo aparece en rutas, sitemap, `llms.txt`, índice del blog y pie sin registrarlo en ninguna lista.
- **Cambios en el módulo SEO**:
  - `lib/seo/publicSeo.ts`: `sitemapEntries()` pasa a una lista de rutas públicas con alternativas por entrada, `buildLlmsTxt()` añade una sección de contenido y hay nuevas funciones de JSON-LD.
  - `lib/landingMetadata.ts`: se generaliza para recibir título, descripción, ruta e idiomas.
- **i18n**: `lib/i18n/language.ts` (`landingLanguageForPath`) pasa a fijar el idioma por ruta: `/en/*` en inglés, y en español todo lo que no sea una ruta de la aplicación (`PRIVATE_PATHS`). Se añaden textos nuevos (resumen WordPress, problemas nuevos, blog) en ES y EN en `lib/i18n/ui.ts`.
- **Crawler** (`seoaudit/apps/crawler/src/`):
  - `sitemap/discover.ts` devuelve también la fuente del sitemap;
  - nuevo detector de plataforma a partir del HTML y las cabeceras;
  - `CrawlResult` añade el resumen del sitio.

  El comportamiento para usuarios con cuenta solo cambia en que ahora se encuentran más sitemaps.
- **Analizador gratuito**: `lib/free/issues.ts`, `lib/free/types.ts`, `lib/free/jobs.ts`, `components/landing/FreeAnalyzer.tsx` y `components/landing/FreeTools.tsx`. El analizador se separa de la sección para poder incrustarlo.
- **Contenido editorial**: tres archivos MDX. Los precios en MXN necesitan investigación con fuentes y una revisión antes de publicar.
