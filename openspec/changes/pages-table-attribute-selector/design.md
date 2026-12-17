# Design

## Context

La motivación está en proposal.md ("Why"). Estado actual relevante, con rutas relativas a `seoaudit/apps/web`:

- **Columnas repetidas.** Están definidas por separado en el JSX de `components/SiteDetailsTabs.tsx`, en `EXPORT_COLUMNS` y `exportCells` de `lib/sitePages/export.ts`, en los anchos por posición del PDF y en los del XLSX.
- **Datos que ya llegan al cliente.** `listPagesBySite` incluye `canonical`, `ogUrl`, `metaTags`, `htmlLang` y `alternates`. `og:title`, `og:description`, `og:image` y `robots` están en `metaTags`.
- **Datos guardados que no se consultan.** `links`, `images`, `jsonLd` y `bodyText`. `bodyText` puede medir 20 000 caracteres por página.
- **Consulta compartida.** "Generar todas" también usa `listPagesBySite`.
- **Listas vacías engañosas.** `links`, `images` y `jsonLd` se guardan desde el 2 de noviembre de 2026. Mongoose crea arreglos vacíos por defecto, así que en páginas anteriores un `[]` no significa "cero". `hasGeoSignals` (`lib/geo/pages.ts`) ya resuelve esto mirando si `bodyText` existe.
- **Enlaces.** El crawler guarda `tel:` y `mailto:` con `isExternal: false`, y quita duplicados por página.
- **Páginas no leídas.** Se guardan con `statusCode: 0` y `bodyText` vacío.
- **Pruebas.** Vitest sin DOM: lo que se quiera probar debe estar en funciones puras.

## Goals / Non-Goals

**Goals:**
- Que agregar un atributo futuro sea agregar una entrada al catálogo y su celda.
- Que la tabla, el PDF y el XLSX no puedan mostrar columnas o valores distintos.
- No aumentar de forma apreciable lo que se envía al navegador.

**Non-Goals:**
- Consultar al servidor al aplicar una selección. Los datos de todos los atributos llegan con la página.
- Un sistema genérico de tablas para otras pantallas.

## Decisions

### 1. Un catálogo de columnas: `lib/sitePages/columns.ts`
Un arreglo ordenado define cada columna con `id`, `group`, `headerKey`, `text(row, t)`, `xlsx(row, t)`, ancho relativo para el PDF, ancho del XLSX y alineación. De ahí salen `BASE_COLUMNS`, `SELECTABLE_COLUMNS` y `resolveColumns(selected)`, que antepone la URL, descarta ids desconocidos y aplica el orden del catálogo.

Orden: URL, Título, Descripción, Idiomas, Encabezados, Estado, canonical, robots, idioma del HTML, og:title, og:description, og:image, og:url, enlaces internos, enlaces externos, imágenes, imágenes sin texto alt y tipos de schema.

- *Alternativa: condicionales en el JSX y en la exportación.* Se descarta porque mantiene las cuatro definiciones actuales, ahora con 18 columnas.

### 2. Las celdas de React van aparte del catálogo
`components/PageAttributeCell.tsx` elige la celda según el id. Conserva `HreflangCell`, `OgUrlCell` y los distintivos de Estado, y usa una celda genérica de texto, URL o número para el resto. El catálogo queda sin JSX, así que la exportación no carga componentes y se puede probar sin DOM. Un `Record<ColumnId, …>` hace que TypeScript falle si falta la celda de una columna.

Los valores vienen de sitios de terceros: solo se enlazan si empiezan por `http://` o `https://`, como ya hace `OgUrlCell`. `og:image` se muestra como enlace, sin cargar la imagen.

### 3. Conteos en el servidor, con consulta propia
`listPageMetricsBySite(siteId, { limit })`, en `pageRepository`, usa una agregación con el mismo orden y tope que `listPagesBySite`. Proyecta solo `links.url`, `links.isExternal`, `images.alt`, `jsonLd.parsed`, `statusCode` y si `bodyText` es texto, sin traer su contenido. La agregación debe convertir `siteId` a `ObjectId`, porque Mongoose no lo hace en `aggregate`.

Una función pura, `toPageMetrics` (`lib/sitePages/metrics.ts`), convierte cada documento en uno de estos resultados:

| Caso | Resultado |
|---|---|
| `bodyText` no existe | `{ status: 'recrawl' }` |
| `statusCode` es 0 o falta | `{ status: 'unavailable' }` |
| Resto | `{ status: 'ok', internalLinks, externalLinks, images, imagesWithoutAlt, schemaTypes }` |

`app/sites/[siteId]/page.tsx` une los resultados a las páginas por `_id` antes de serializar. Si la consulta falla, se registra el error y las páginas quedan como `unavailable`, sin tumbar la vista.

- Los tipos de schema salen de `nodesFromBlocks` y `typesOf` (`lib/geo/jsonld.ts`), para coincidir con la pestaña GEO.
- *Alternativa: ampliar `listPagesBySite`.* Se descarta porque haría más pesada "Generar todas" y enviaría los arreglos completos al navegador.
- *Alternativa: contar dentro de Mongo.* Se descarta porque las reglas de `tel:`, alt y `@graph` son más fáciles de leer y probar en TypeScript. Con un tope de 100 páginas el costo es aceptable.
- *Alternativa: pedir los conteos al aplicar.* Se descarta porque agrega un endpoint, permisos y estados de carga para unos pocos números por página.

### 4. `PageRow` crece con los atributos
`toPageRow` agrega canonical, robots, `htmlLang`, los valores Open Graph y `metrics`. `og:description` usa solo el valor de `metaTags`, mientras que `description` conserva su respaldo. El idioma del HTML se capturó junto con `alternates`: si faltan ambos, la celda pide volver a rastrear.

### 5. Estado de la selección
`SiteDetailsTabs` guarda la selección aplicada en `useState<ColumnId[] | null>`, donde `null` es la vista base. Al vivir ahí sobrevive al cambio de pestaña y se pierde al recargar, como pide el spec.

`components/PageAttributeSelector.tsx` guarda el borrador de casillas. Al abrirse parte de la selección aplicada, o vacío en la vista base. Usa `details`/`dropdown` de daisyUI, como `ExportPagesMenu`, con casillas en `fieldset` por grupo, y va fuera del contenedor con scroll para no quedar recortado. Con la vista temporal activa, el botón indica cuántos atributos hay y al lado aparece "Volver a la base".

- *Alternativa: aplicar cada casilla al instante.* Se descarta porque la selección sustituye a la base: con el primer clic desaparecerían las demás columnas.

### 6. Exportación por columnas
`exportPages`, `buildPagesPdf` y `buildPagesXlsx` reciben las columnas activas. `ExportPagesMenu` recibe las aplicadas, nunca el borrador.
- **PDF:** los anchos relativos se reparten sobre el ancho útil de la hoja. Los colores de Estado y de `og:url` se aplican por id de columna y no por posición.
- **XLSX:** los conteos se escriben como números. Un valor "volver a rastrear" se escribe como texto y uno no disponible como celda vacía. La lista de encabezados va al final, solo si Encabezados está en la vista.
- **Aviso:** `PDF_COMFORTABLE_COLUMNS = 8` vive en el catálogo, para que el menú no importe el módulo de exportación, que se carga solo al usarlo.

### 7. Resúmenes sobre la tabla
`OgUrlSummary` se pinta solo si `ogUrl` está entre las columnas activas. `HreflangSummary` no cambia y se sigue mostrando en todas las vistas.

## Risks / Trade-offs

- **[Los problemas de `og:url` dejan de verse al entrar]** → Es la consecuencia de sacarla de la base. El atributo está en el selector y conserva sus avisos.
- **[`www` cuenta como externo]** El crawler compara el host exacto, así que un enlace de `ejemplo.com` a `www.ejemplo.com` es externo. → Se respeta el valor guardado, y el spec define "interno" como mismo host.
- **[JSON-LD grande]** `jsonLd.parsed` puede pesar varios KB por página. → Se lee solo en el servidor, con tope de 100 páginas, y al navegador llegan únicamente los tipos.
- **[PDF ilegible con 18 columnas]** → Aviso a partir de 9 columnas y sugerencia de XLSX, sin bloquear.
- **[Tabla ancha en pantalla]** → Se mantiene el scroll horizontal actual y los textos recortados.
- **[Orden de archivado]** Los deltas de `site-pages-view` y `site-pages-export` modifican requisitos de `pages-table-pagination-export`, que no está archivado. → Se archiva primero ese cambio; está anotado en tasks.md.

## Migration Plan

Sin migración de datos ni variables nuevas. El despliegue es normal y el rollback consiste en revertir el commit.
