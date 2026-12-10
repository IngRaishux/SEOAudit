# Tasks

## 1. Pipeline de contenido (spike)

- [x] 1.1 Instalar `@content-collections/core`, `@content-collections/next` y `@content-collections/mdx` en `apps/web`. Envolver `next.config.ts` con `withContentCollections`, crear `content-collections.ts` con una colección de prueba y añadir el alias `content-collections` en `tsconfig.json` y `.content-collections/` en `.gitignore`. Verificar con un MDX de prueba con frontmatter YAML y un componente inyectado que: (a) `next dev` con Turbopack lo renderiza y regenera al editar o añadir un archivo; (b) `next build` pasa; (c) un frontmatter no válido rompe el build nombrando el archivo. Si algún punto falla, aplicar el plan B (Velite) de la decisión 1 y anotar el resultado en `design.md`.
- [x] 1.2 Con dos colecciones (índice y cuerpo) sobre los mismos archivos de prueba, comprobar en la salida de `next build` que una ruta que solo importa la de índice no incluye el código MDX compilado. Si una sola colección ya se separa por tree-shaking, simplificar el diseño a una colección por tipo y anotarlo en la decisión 2.

## 2. Registro y modelo de contenido

- [x] 2.1 Crear `lib/content/schema.ts`: esquema Zod del frontmatter (title, description, lang, slug, publishedAt, updatedAt?, canonical?, author?, translation?, draft?) con mensajes que nombren el archivo y el campo. Verificar con tests de Vitest los casos válido, sin descripción y con fecha no válida.
- [x] 2.2 Definir en `content-collections.ts` las colecciones de páginas (`paginas/{es,en}`) y artículos (`blog/{es,en}`), en su variante de índice y de cuerpo según el resultado de 1.2, usando el esquema de 2.1. El idioma y el slug se derivan de la ruta del archivo, y un frontmatter que los contradiga rompe el build. Crear `content/paginas/en/` y `content/blog/en/` vacías con `.gitkeep` y borrar el contenido de prueba del spike. Verificar que `next build` pasa con las carpetas en inglés vacías y falla con un frontmatter cuyo `lang` contradice la carpeta.
- [x] 2.3 Crear `lib/content/` con `publishedContent()`, `findContent()`, `findBody()`, `contentPath()`, `canonicalFor()` y `translationOf()`, escritas como funciones puras que reciben las colecciones. Verificar con tests sobre colecciones de fixtures que incluyan contenido en inglés: rutas de los cuatro casos tipo-idioma (`/<slug>`, `/en/<slug>`, `/blog/<slug>`, `/en/blog/<slug>`), canonical calculada y explícita, y borradores excluidos con `VERCEL_ENV=production` e incluidos en preview.
- [x] 2.4 Añadir a `lib/content/` las validaciones de conjunto. Verificar con tests de fixtures que fallan con un mensaje que nombra los archivos ante:
  - un slug duplicado;
  - un slug que coincide con un segmento de `app/` o `app/en/`, con `blog` o con `PRIVATE_PATHS`;
  - una ruta de contenido que empieza como texto por una entrada de `PRIVATE_PATHS` (p. ej. `/sites-web-mexico`);
  - una traducción no recíproca, de otro tipo, del mismo idioma o inexistente.

  Verificar también que una traducción en borrador se ignora en producción.

## 3. SEO técnico generalizado

- [x] 3.1 Generalizar `landingMetadata()` en `pageMetadata()` (canonical, Open Graph con `article`, locale y alternativas opcionales), y dejar `landingMetadata(lang)` como una llamada a ella. Verificar que `landingMetadata.test.ts` sigue pasando y añadir tests para contenido sin traducción (sin `languages`), para una página de contenido traducida de fixture (`es`, `en` y `x-default` recíprocos) y para artículo (tipo `article` con fechas).
- [x] 3.2 Añadir `publicRoutes()` en `lib/seo/publicSeo.ts` y reescribir `sitemapEntries()` sobre esa función: alternativas por entrada, `lastModified` y `/blog` solo si hay artículos en ese idioma. Verificar en `publicSeo.test.ts` que el sitemap contiene las seis URLs de la spec, que el contenido solo en español no declara alternativas y que, con un par traducido de fixture, ambas entradas declaran sus alternativas.
- [x] 3.3 Añadir la sección de contenido a `buildLlmsTxt()` y crear `contentJsonLd(entry)` (`WebPage` o `Article` + `BreadcrumbList`, enlazados a `#organization` y `#website`). Verificar con tests la salida de `llms.txt` y el JSON-LD de un artículo (`datePublished`, `inLanguage`, `publisher`).
- [x] 3.4 Confirmar que `robotsConfig()` no necesita cambios y añadir un test que asegure que ninguna regla `Disallow` cubre `/blog`, `/en/blog` ni ninguna ruta de contenido publicada, comparando por prefijo como lo hace `robots.txt`.

## 4. Idioma por ruta

- [x] 4.1 Sustituir `landingLanguageForPath` por `routeLanguageForPath` (`/en` y `/en/*` → `en`; primer segmento en `PRIVATE_PATHS` o archivo con extensión → `null`; resto → `es`, con comparación por segmento) y usarla en `middleware.ts`, sin cambiar la protección de rutas. Verificar con tests de `language`:
  - `/`, `/auditoria-seo-gratis`, `/blog/x` y `/sites-web-mexico` → `es`;
  - `/en`, `/en/free-seo-audit` y `/en/blog/x` → `en`;
  - `/login`, `/dashboard/x`, `/sites/abc`, `/api/free/quota`, `/invite/t` y `/robots.txt` → `null`.
- [x] 4.2 Añadir un test que recorra los segmentos de primer nivel de `app/` y falle si alguno, salvo `en`, `blog`, `[slug]`, `api` y los archivos de metadatos (`robots.ts`, `sitemap.ts`, `llms.txt`, `icon.svg`…), no está cubierto por `PRIVATE_PATHS`. Verificar que hoy pasa y que falla al crear una carpeta de prueba `app/nueva-ruta/`.

## 5. Analizador incrustable

- [x] 5.1 Extraer `FreeAnalyzerBlock({ lang })` de `FreeTools.tsx` (tarjeta y estado activo o desactivado), con `id="auditar"`, y hacer que `FreeTools` lo use. Verificar que la home muestra la sección `#free-tools` igual que antes y que, con `FREE_TOOLS_ENABLED=false`, el bloque muestra la invitación a registrarse sin formulario.

## 6. Rutas y plantillas del contenido

- [x] 6.1 Crear un componente de página de contenido compartido que reciba `lang` (`generateStaticParams`, `dynamicParams = false`, `generateMetadata` con `pageMetadata`, JSON-LD y `<Analizador />` inyectado con el `lang` del frontmatter), con una plantilla de tipografía legible coherente con el tema de la landing. Montarlo en `app/[slug]/page.tsx` (es) y `app/en/[slug]/page.tsx` (en). Verificar que `/auditoria-seo-gratis` responde 200 con el contenido en el HTML del servidor, que un slug inexistente responde 404 y que `next build` pasa con `content/paginas/en/` vacío y `/en/auditoria-seo-gratis` responde 404.
- [x] 6.2 Crear `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `app/en/blog/page.tsx` y `app/en/blog/[slug]/page.tsx`: índice ordenado por fecha, plantilla de artículo con fecha visible y migas de pan, aviso y `noindex` para borradores fuera de producción, y `/en/blog` con 404 si está vacío. Verificar en `next build` y en el navegador el orden del índice, el 404 de `/en/blog` y el aviso de borrador en desarrollo.
- [x] 6.3 Hacer que el pie funcione fuera de la home: enlaces a `/#tools`, `/#how-it-works` y `/#faq` cuando no se está en la landing, más enlaces a las páginas de contenido publicadas y a `/blog` del idioma. Añadir los textos en `lib/i18n/ui.ts`. Verificar que el pie de `/` contiene los enlaces de la spec y que los enlaces de sección funcionan desde `/blog`.

## 7. Descubrimiento de sitemaps (crawler)

- [x] 7.1 Ampliar `SITEMAP_PATHS` con el orden del design. Hacer que `discoverSitemap()` devuelva `{ url, source }` con la URL final tras redirecciones, aplicando `accept()` sobre esa URL, y con reintento por `GET` si `HEAD` devuelve 405. Verificar con tests (fetch simulado): Yoast o Rank Math en `/sitemap_index.xml`, `/sitemap.xml` → `/wp-sitemap.xml`, y redirección a otro host descartada con mismo host activo.
- [x] 7.2 Leer todas las líneas `Sitemap:` de `robots.txt` y usar la primera aceptada que responda bien. Verificar con tests los escenarios "primera declaración de otro dominio" y "primera declaración rota", y que `NoSitemapError` se mantiene sin candidatas.
- [x] 7.3 Clasificar la fuente del sitemap (ruta final y marcas del XML raíz expuestas por `parseSitemapEntries`, sin peticiones nuevas) y añadir `sitemapSource` a `CrawlResult`. Verificar con fixtures de sitemaps reales de Yoast, Rank Math y WordPress nativo en `__fixtures__`, y que `index.test.ts` y `sameHostOnly.test.ts` siguen pasando.

## 8. Detección de WordPress (crawler)

- [x] 8.1 Crear `site/platform.ts` con `detectPlatform(html)` y combinar las señales de las páginas y del sitemap en `CrawlResult.site`. Verificar con fixtures HTML (WordPress con Yoast, WordPress con Rank Math, WordPress sin plugin, WordPress con comentarios eliminados pero con clase de schema, sitio no WordPress) y con un test de `crawlSite` que confirme que no hay peticiones adicionales.

## 9. Comprobaciones en el analizador gratuito

- [x] 9.1 Añadir `canonical`, `robots` y `archiveKind` a `FreePageSummary` y `site` a `FreeJobStatus`, rellenados en `lib/free/jobs.ts`. Verificar con un test de mapeo que los campos llegan desde `PageSeo` y `CrawlResult`.
- [x] 9.2 Crear `archiveKind(url)` y ampliar `pageIssues()` con `missing-canonical`, `canonical-other-url`, `canonical-other-host` y `possible-archive-duplicate`, con la normalización de URL del design. Verificar en `issues.test.ts` cada escenario de la spec `wordpress-audit` (canonical equivalente, noindex, paginación, sitio no WordPress).
- [x] 9.3 Mostrar en `FreeAnalyzer` el resumen del sitio (WordPress, plugin SEO y sitemap con su fuente) y los nuevos problemas con su explicación, con textos ES y EN en `lib/i18n/ui.ts`. Verificar en el navegador contra un sitio WordPress real que el resumen y los problemas aparecen en español en `/auditoria-seo-wordpress` y en inglés en `/en`, y que el cupo descontado no cambia respecto a un sitio no WordPress.

## 10. Contenido editorial

- [x] 10.1 Escribir `content/paginas/es/auditoria-seo-gratis.mdx` para México: qué revisa (solo comprobaciones reales del analizador), cupo de 20 páginas al día tomado del mismo valor que `FREE_LIMITS`, FAQ y `<Analizador />` al final. Verificar contra la spec `public-content` ("Página pilar") y que el título y el H1 apuntan a "auditoría SEO gratis", distintos de los de la home.
- [x] 10.2 Escribir `content/paginas/es/auditoria-seo-wordpress.mdx`: sitemaps de Yoast, Rank Math y WordPress nativo, canonicals y archivos duplicados, enlace a la página pilar y `<Analizador />`. Verificar que cada promesa corresponde a un requisito de `wordpress-audit` (escenario "Promesas de la página WordPress").
- [x] 10.3 Investigar los rangos de precio de una auditoría SEO en México (freelance, agencia, enterprise) con fuentes citables y fecha. Escribir `content/blog/es/cuanto-cuesta-auditoria-seo-mexico.mdx` en `draft: true`, con rangos en MXN, si incluyen IVA, qué incluye cada nivel, fuentes y fecha visible, y enlace a la página pilar. Verificar que cada rango tiene fuente y que el artículo no aparece en `sitemap.xml` con `VERCEL_ENV=production`.

## 11. Verificación de integración

- [x] 11.1 Ejecutar `npm test` en `apps/web` y `apps/crawler`, `npm run lint` y `next build`. Verificar que todo pasa, que el build lista las rutas del contenido, y que las funciones de `/blog` y `sitemap.xml` no incluyen el código MDX de los artículos.
- [ ] 11.2 Con `next start`, revisar cada URL nueva: estado 200, `<html lang="es">` con la cookie `language=en`, canonical, ausencia de hreflang, 404 en `/en/<slug>` y `/en/blog`, JSON-LD válido (validator.schema.org), `sitemap.xml`, `llms.txt` y `robots.txt`. Hacer además un análisis completo desde `/auditoria-seo-gratis`. Anotar el resultado en el PR.

## Workflow follow-up

- Revisar el artículo de precios en el deploy de preview y, tras aprobarlo, quitar `draft` y desplegar.
- Tras el deploy: enviar `sitemap.xml` en Search Console y Bing Webmaster y validar los resultados enriquecidos.
- Al archivar: fusionar los requisitos de `wordpress-audit` con "Resultados por página" de `free-tools`, y revisar el requisito de sitemap de los cambios `hreflang-alternates` y `geo-schema-and-llms` (ver la nota en `proposal.md`).
