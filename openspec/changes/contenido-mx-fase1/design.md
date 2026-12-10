# Design

## Context

Ver `proposal.md` (Why). Estado actual que condiciona el diseño:

- **SEO técnico centralizado** en `apps/web/lib/seo/publicSeo.ts` y `lib/landingMetadata.ts`, pero pensado para dos URLs:
  - `sitemapEntries()` aplica a cada entrada las alternativas es/en de la home;
  - `landingMetadata()` lee siempre `home.meta`.
- **Idioma**: el root layout (`app/layout.tsx`) fija `<html lang>` con `getRequestLanguage()`, en este orden: cabecera `x-landing-lang` que pone el middleware, cookie, `Accept-Language`. El middleware solo pone la cabecera para `/` y `/en` (`landingLanguageForPath`). Cualquier otra ruta hereda la cookie.
- **Analizador gratuito**: `components/landing/FreeAnalyzer.tsx` es un componente cliente que recibe `texts`, `lang` y `siteKey`. `FreeTools.tsx` es la sección servidor que lo envuelve y decide si las herramientas están activas (`freeToolsEnabled()` y `turnstileSiteKey()`). Los problemas por página salen de `lib/free/issues.ts`, y `FreePageSummary` no incluye canonical ni robots.
- **Crawler** (`apps/crawler/src`):
  - `discoverSitemap()` prueba cinco rutas con `HEAD` y redirección automática, pero devuelve la URL candidata, no la final;
  - después lee solo la primera línea `Sitemap:` de `robots.txt`;
  - `parseSitemapEntries()` ya resuelve índices de sitemaps;
  - `PageSeo` ya trae `canonical` y `robots`, y `parse.ts` recibe el HTML completo (con comentarios) para la canonical.
- **Plataforma**: Next 16.2 con Turbopack por defecto, despliegue en Vercel, tests con Vitest en `apps/web` y `apps/crawler`.

## Goals / Non-Goals

**Goals:**
- Publicar un contenido nuevo es solo añadir un archivo `.mdx`, sin tocar código ni listas. El SEO técnico (metadatos, sitemap, `llms.txt`, JSON-LD y enlaces del pie) sale de las colecciones de contenido.
- La solución escala a cientos de artículos: el índice del blog, el sitemap y `llms.txt` no cargan el cuerpo compilado de cada artículo.
- Contenido renderizado en el servidor y sin JavaScript extra, salvo el analizador incrustado.
- Las comprobaciones WordPress son funciones puras, con tests a partir de fixtures de HTML y sitemaps reales.

**Non-Goals:**
- Soporte de bases de categoría o etiqueta personalizadas en WordPress (por ejemplo, `/temas/` en lugar de `/category/`). Solo se reconocen las bases por defecto.
- Funciones del blog que el crecimiento hará necesarias pero que no entran en esta fase: etiquetas, paginación del índice, artículos relacionados, RSS e imágenes OG por artículo. El esquema y las colecciones se diseñan para añadirlas sin migrar contenido (campos opcionales y `transform`).
- Cambiar el rastreo de usuarios con cuenta, más allá de que el descubrimiento de sitemaps encuentra más sitios.

## Decisions

### 1. content-collections como pipeline de contenido

Se usan `@content-collections/core`, `@content-collections/next` y `@content-collections/mdx`. `next.config.ts` se envuelve con `withContentCollections`, y la configuración vive en `apps/web/content-collections.ts`. La herramienta:
- lee los `.mdx` de `content/` con su frontmatter YAML;
- valida el frontmatter con un esquema Zod (un error rompe el build y nombra el archivo);
- compila el MDX al hacer build;
- genera módulos tipados en `.content-collections/generated` (en `.gitignore`), que se importan con el alias `content-collections`;
- en `next dev`, vigila los archivos y regenera al añadir o editar uno.

El cuerpo se renderiza con `MDXContent` (`@content-collections/mdx/react`), que acepta `components`. Por ahí se inyecta `<Analizador />` (decisión 6).

Como el contenido llega como datos generados al compilar, el bundler los incluye sin `fs` en tiempo de petición. Esto importa porque `layout.tsx` usa `headers()`, así que todas las páginas se renderizan en una función de Vercel en cada petición.

- **Alternativa: `@next/mdx` con un registro de imports escrito a mano.** Exige una línea por artículo y carga el módulo compilado de todos los artículos en el índice y el sitemap. No escala al volumen previsto.
- **Alternativa: script propio que genere el registro.** Acabaría reimplementando el modo watch, la caché y la separación de metadatos que content-collections ya resuelve.
- **Alternativa: `fs` + `gray-matter` + `next-mdx-remote`.** Exige `outputFileTracingIncludes` y compilar el MDX en cada petición.
- **Plan B: Velite.** Si content-collections no funciona con Next 16.2 + Turbopack (spike, tarea 1.1), Velite hace lo mismo en un proceso independiente del bundler. Las colecciones, el esquema y el resto del diseño no cambian.

### 2. Colecciones, esquema y API de contenido

Se definen dos tipos de colección sobre `content/`: páginas (`paginas/{es,en}/**/*.mdx`) y artículos (`blog/{es,en}/**/*.mdx`). El idioma y el slug salen de la ruta del archivo, no del frontmatter. Así no pueden contradecirse: un frontmatter que declare un `lang` o un `slug` distinto del que indica la ruta rompe el build.

**Metadatos separados del cuerpo.** Cada tipo tiene dos colecciones sobre los mismos archivos:
- una **de índice**, solo con frontmatter y campos calculados (ruta, canonical y, más adelante, tiempo de lectura o extracto);
- una **de cuerpo**, con el MDX compilado.

El índice del blog, el sitemap, `llms.txt`, el pie y `generateStaticParams` importan solo las colecciones de índice. Solo la página de un contenido busca su cuerpo. En el spike (tarea 1.1) se comprueba en la salida del build que la ruta del índice no incluye los cuerpos. Si content-collections ya los excluye por tree-shaking con una sola colección, se simplifica a una colección por tipo.

`lib/content/` expone la API que usa el resto de la aplicación, sin acoplarla a la herramienta:
- `publishedContent(kind?, lang?)`: excluye los borradores en producción;
- `findContent(kind, lang, slug)` y `findBody(kind, lang, slug)`;
- `contentPath(entry)`;
- `canonicalFor(entry)`;
- `translationOf(entry)`.

**Validaciones de conjunto** al cargar `lib/content/` (fallan en build y en tests):
- slugs únicos por tipo e idioma;
- ninguna página de contenido choca con una ruta reservada: los segmentos de `app/` y `app/en/`, `blog`, y los de `PRIVATE_PATHS`;
- ninguna ruta de contenido **empieza por** una entrada de `PRIVATE_PATHS` como texto. `robots.txt` compara por prefijo, así que `Disallow: /sites` bloquearía también un slug como `/sites-web-mexico` y lo sacaría de los buscadores;
- traducciones válidas: `translation` es el slug del otro idioma, y debe existir, ser del mismo tipo, estar en el otro idioma y ser recíproca.

`translationOf(entry)` devuelve la traducción solo si está publicada, y de esa función salen el hreflang de los metadatos y el del sitemap.

**Resultado del spike (tareas 1.1 y 1.2, con `@content-collections/core` 0.15.5, `next` 0.2.12 y `mdx` 0.2.2):**
- content-collections funciona con Next 16.2.5 + Turbopack: renderiza en `next dev`, regenera al añadir un archivo (≈1 s), pasa `next build` y aborta el build con `Validation failed on <archivo>: - <campo>: Required` si el frontmatter no es válido. No hace falta el plan B.
- Con dos colecciones, el `page.js.nft.json` de una ruta que solo importa la de índice no incluye el chunk con el código MDX. Se mantienen las dos colecciones por tipo: con una sola, el cuerpo sería un campo del mismo objeto y no se podría separar.
- La colección de índice usa el parser `frontmatter-only`, que no carga el cuerpo.

Los tests de `lib/content/` usan fixtures, inyectando las colecciones como parámetro de funciones puras, así que no dependen del contenido real.

### 3. Rutas

```
app/[slug]/page.tsx            -> paginas/es/*.mdx      (dynamicParams = false)
app/en/[slug]/page.tsx         -> paginas/en/*.mdx      (dynamicParams = false)
app/blog/page.tsx              -> índice es
app/blog/[slug]/page.tsx       -> blog/es/*.mdx         (dynamicParams = false)
app/en/blog/page.tsx           -> índice en (notFound() si vacío)
app/en/blog/[slug]/page.tsx    -> blog/en/*.mdx         (dynamicParams = false)
```

`generateStaticParams` sale de las colecciones de índice, y `dynamicParams = false` hace que un slug desconocido dé 404. Next prioriza las rutas estáticas (`/login`, `/llms.txt`, `/en/blog`, etc.) sobre `[slug]`, y la validación de rutas reservadas impide que un contenido tape una ruta de la aplicación.

`[slug]` y `en/[slug]` comparten un componente de página que recibe `lang`; lo mismo hacen las dos rutas de artículo y los dos índices. Cada archivo de ruta solo fija el idioma, así que la versión inglesa no duplica lógica.

`content/paginas/en/` y `content/blog/en/` empiezan vacíos. Con cero contenidos en inglés, `generateStaticParams` devuelve `[]` y Next sirve 404 en `/en/<slug>`; esto se comprueba en `next build` (tarea 6.1). Las carpetas vacías llevan un `.gitkeep`. Los tests de la infraestructura en inglés usan colecciones de fixtures, no contenido real.

- **Alternativa: una carpeta por página (`app/auditoria-seo-gratis/page.tsx`).** Obliga a crear código por cada página nueva, que es lo que se quiere evitar.

### 4. Idioma por prefijo de ruta

`landingLanguageForPath` pasa a ser `routeLanguageForPath(pathname)`, una función pura que no conoce el contenido:
- `/en` y todo lo que empieza por `/en/` → `en`. En `app/en/` solo hay contenido público;
- una ruta cuyo primer segmento coincide con una entrada de `PRIVATE_PATHS` (`/dashboard`, `/login`, `/api/`, `/invite/`, etc.) → `null`, y el idioma sale de la cookie, como hoy;
- una ruta cuyo último segmento tiene extensión de archivo (`/robots.txt`, `/llms.txt`, `/icon.svg`) → `null`;
- cualquier otra ruta (`/`, `/blog/*`, páginas de contenido) → `es`.

La comparación es **por segmento**, no por prefijo de texto: `/sites` cubre `/sites` y `/sites/x`, pero no un slug como `/sites-web-mexico`.

Así el middleware no importa contenido ni listas generadas. `PRIVATE_PATHS` ya enumera las rutas de la aplicación, porque son las que `robots.txt` bloquea, y cualquier ruta nueva de la aplicación tiene que entrar en esa lista de todos modos. Una URL inexistente recibe `es` y responde 404, sin efecto visible.

Un test recorre los segmentos de `app/` y falla si una ruta de la aplicación que no es contenido (no es `en`, `blog`, `[slug]`, un archivo de metadatos ni `api`) no está en `PRIVATE_PATHS`. Esto evita que una ruta nueva olvidada reciba `es` forzado. Se mantiene el comportamiento de la landing: la cookie de idioma se actualiza, así que quien llega por un artículo en español sigue en español al registrarse.

- **Alternativa: un root layout propio con otro `lang` (route group).** Separar root layouts obliga a recargar la página completa al navegar entre grupos y duplica el layout.

### 5. Registro de rutas públicas para el SEO técnico

`lib/seo/publicSeo.ts` añade `publicRoutes()`, que une las dos landings, los índices del blog que tengan artículos y el contenido publicado. Cada entrada lleva `{ path, lang, lastModified?, priority, alternates? }`. A partir de ahí:
- `sitemapEntries()` mapea esa lista;
- `buildLlmsTxt()` añade una sección "Contenido / Content";
- `contentJsonLd(entry)` genera `WebPage` o `Article` + `BreadcrumbList`, reutilizando los `@id` de `#organization` y `#website` que ya existen.

`landingMetadata()` se generaliza en `pageMetadata({ title, description, path, lang, alternates?, article? })`, y `landingMetadata(lang)` pasa a ser una llamada a ella. Así los tests existentes siguen sirviendo. Las alternativas solo se emiten si `translationOf(entry)` devuelve una traducción publicada.

### 6. Analizador incrustable

Se extrae de `FreeTools.tsx` un componente servidor, `FreeAnalyzerBlock({ lang })`, con la tarjeta y la lógica de activo o desactivado. `FreeTools` lo usa en la home, y el MDX lo recibe como `<Analizador />` mediante la prop `components` al renderizar, con el `lang` del frontmatter ya inyectado. El cupo, Turnstile y las rutas `/api/free/*` no cambian. El ancla `#free-tools` sigue siendo exclusiva de la home: el bloque incrustado usa `id="auditar"`.

### 7. Descubrimiento de sitemaps

Nuevo orden de candidatas: `/sitemap_index.xml`, `/wp-sitemap.xml`, `/sitemap.xml`, `/sitemap-index.xml`, `/sitemap-0.xml`, `/en/sitemap.xml`, `/es/sitemap.xml`. `discoverSitemap()` devuelve `{ url, source }`, usando `res.url` (la URL final) cuando hubo redirección, y comprueba `accept()` también sobre esa URL. `readRobotsSitemaps()` devuelve todas las líneas `Sitemap:`, y se usa la primera que acepte el filtro y responda bien.

La fuente se clasifica con una función pura a partir de la ruta final y de las marcas del XML (comentario o XSL de Yoast o de Rank Math). Para leer esas marcas, `parseSitemapEntries` expone el texto del sitemap raíz que ya descarga, así que no hay peticiones nuevas.

`crawlSite()` sigue lanzando `NoSitemapError` y añade `sitemapSource` al resultado. Cambiar el valor de retorno de `discoverSitemap` afecta solo a `crawlSite`, que es el único que lo usa.

- **Alternativa: hacer `GET` en lugar de `HEAD`.** Algunos servidores devuelven 405 a `HEAD`. Se deja el `HEAD` actual y se añade como reintento un `GET` solo si `HEAD` devuelve 405.

### 8. Detección de WordPress y plugin

`apps/crawler/src/site/platform.ts` contiene una función pura, `detectPlatform(html) -> { wordpress: boolean; seoPlugin: 'yoast' | 'rank-math' | null }`, que busca:
- WordPress: `meta[name=generator]` con "WordPress", rutas `/wp-content/` o `/wp-includes/`, o `link[rel="https://api.w.org/"]`;
- Yoast: comentario "optimized with the Yoast SEO plugin" o clase `yoast-schema-graph`;
- Rank Math: comentario "Search Engine Optimization by Rank Math" o clase `rank-math-schema`.

Se aplica al HTML de cada página durante el parseo, y `crawlSite()` combina las señales de todas las páginas y del sitemap en `CrawlResult.site = { sitemapUrl, sitemapSource, wordpress, seoPlugin }`. Así no hay peticiones extra, y se cumple el requisito de cupo.

### 9. Problemas nuevos en el modo gratuito

`FreePageSummary` añade `canonical`, `robots` y `archiveKind`. `FreeJobStatus` añade `site`.

En `lib/free/`:
- `archiveKind(url)` es una función pura que reconoce `/category/`, `/tag/`, `/author/`, `/page/N`, `?paged=N` y rutas que son solo fecha (`/2024/`, `/2024/05/`);
- `pageIssues()` añade `missing-canonical`, `canonical-other-url`, `canonical-other-host` y `possible-archive-duplicate`. Este último solo aplica si el sitio es WordPress, la página es un archivo, no tiene `noindex` y su canonical no apunta a otra URL;
- las URLs se comparan normalizando con `URL`: host en minúsculas, sin fragmento y sin barra final.

`FreeAnalyzer` muestra un resumen del sitio sobre la tabla y los nuevos problemas con su explicación, todo en `lib/i18n/ui.ts` (ES y EN).

### 10. Borradores

`draft: true` en el frontmatter. `publishedContent()` excluye los borradores cuando `VERCEL_ENV === 'production'`. En desarrollo y en los deploys de preview se muestran con `noindex` y un aviso visible, para que el artículo de precios se revise en una URL de preview antes de publicarlo.

## Risks / Trade-offs

- **[Riesgo] Compatibilidad de content-collections con Next 16.2 + Turbopack.** No está verificada. → Mitigación: spike al inicio (tarea 1.1). Si falla, se pasa a Velite (plan B de la decisión 1). `lib/content/` aísla al resto de la aplicación de la herramienta, así que el cambio queda en la configuración y en ese módulo.
- **[Riesgo] Los cuerpos se cuelan en el índice.** Si el bundler no separa las colecciones, la función del índice y la del sitemap crecen con cada artículo. → Mitigación: colecciones de índice y de cuerpo separadas, y una verificación en el spike y en la tarea 11.1 revisando la salida del build.
- **[Riesgo] Una ruta nueva de la aplicación olvidada en `PRIVATE_PATHS`.** Recibiría `es` forzado y además quedaría indexable. → Mitigación: el test de la decisión 4 falla en CI.
- **[Riesgo] Las marcas de los plugins desaparecen.** Los plugins de caché o de minificación (WP Rocket, Autoptimize) suelen quitar los comentarios HTML. → Mitigación: usar también las clases del JSON-LD y las marcas del sitemap; si no se detecta nada, el texto dice "no detectado", nunca "no usa".
- **[Riesgo] Falsos positivos de archivo.** Un sitio no WordPress con `/tag/` sí podría tener contenido único. → Mitigación: solo se aplica con WordPress detectado, y se presenta como "posible duplicado".
- **[Riesgo] Precios inventados o desactualizados.** Restan credibilidad y pueden ser engañosos. → Mitigación: borrador obligatorio, fuentes citadas, fecha visible y revisión humana en preview (spec `public-content`).
- **[Riesgo] Rutas en inglés sin contenido real.** Pueden romperse sin que nadie lo note hasta la siguiente fase. → Mitigación: los tests de `lib/content/`, de los metadatos y del sitemap cubren el caso con una traducción de fixture, y el build comprueba el 404 de `/en/<slug>`.
- **[Trade-off] Una dependencia más** (content-collections) en el camino del build. → Es de código abierto, sin servicio externo (encaja con un stack propio), y queda aislada detrás de `lib/content/`.
- **[Riesgo] Canibalización** entre la home, `/auditoria-seo-gratis` y `#free-tools` para "auditoría SEO gratis". → Mitigación: la página pilar se queda con la intención "gratis" en el título y el H1, la home mantiene la marca y "SEO y GEO", y el bloque de la home enlaza a la página pilar.
- **[Trade-off] Más problemas en el modo gratuito.** El nuevo problema de canonical aparece también en sitios no WordPress analizados desde la home. Es un cambio visible, aunque se considera deseable.

## Migration Plan

1. Merge con el artículo de precios en `draft: true`. Las páginas de contenido salen publicadas.
2. Revisar el artículo en el deploy de preview, aprobar los precios, quitar `draft` y hacer deploy.
3. Tras el deploy: enviar `sitemap.xml` en Search Console y Bing Webmaster, validar el JSON-LD con la prueba de resultados enriquecidos y comprobar `lang` y la canonical de cada URL.
4. Rollback: revertir el merge. Las rutas nuevas desaparecen, y los cambios del crawler son compatibles hacia atrás (solo amplían el descubrimiento).

## Open Questions

- Autor que aparece en `Article`: ¿la organización SEObab o una persona con nombre (mejor para E-E-A-T)? No cambia el esquema: el frontmatter ya admite `author` opcional, y por defecto se usa la organización.
