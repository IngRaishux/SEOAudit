# Tasks

Rutas relativas a `seoaudit/apps/web`.

## 1. Datos de los atributos

- [x] 1.1 Crear `lib/sitePages/metrics.ts` con `toPageMetrics`, según la decisión 3 del diseño. Verificar con `lib/sitePages/metrics.test.ts`: `tel:` y `mailto:` excluidos, cero enlaces externos, alt ausente y vacío, `@graph`, tipo anidado excluido, tipos repetidos, JSON-LD inválido, página sin `bodyText` (`recrawl`) y página con `statusCode` 0 (`unavailable`).
- [x] 1.2 Agregar `listPageMetricsBySite(siteId, { limit })` a `lib/repositories/pageRepository.ts`, con `siteId` como `ObjectId`, orden `_id: 1` y sin devolver `bodyText`. Verificar contra la base local que devuelve las mismas páginas y en el mismo orden que `listPagesBySite`.
- [x] 1.3 Unir los conteos a las páginas por `_id` en `app/sites/[siteId]/page.tsx`, con `SITE_PAGE_LIMIT`, y dejar `unavailable` si la consulta falla. Verificar que los datos enviados al cliente no contienen `links`, `images`, `jsonLd` ni `bodyText`, y que la vista carga si se fuerza un error en la consulta.
- [x] 1.4 Ampliar `SitePageInput`, `PageRow` y `toPageRow` (`lib/sitePages/rows.ts`) con canonical, robots, idioma del HTML, Open Graph y conteos. Verificar en `rows.test.ts`: valor presente y ausente, `og:description` sin respaldo, e idioma del HTML en una página anterior a su captura.

## 2. Catálogo de columnas y exportación

- [x] 2.1 Crear `lib/sitePages/columns.ts` con el catálogo, `BASE_COLUMNS`, `SELECTABLE_COLUMNS`, `resolveColumns` y `PDF_COMFORTABLE_COLUMNS`, y agregar las llaves de i18n de columnas y grupos en es y en. Verificar con `columns.test.ts`: columnas de la base, URL siempre primera, orden del catálogo sin importar el de selección, y que toda columna tiene texto de encabezado en los dos idiomas.
- [x] 2.2 Cambiar `lib/sitePages/export.ts` para recibir las columnas activas en encabezados, celdas, PDF y XLSX. Verificar en `export.test.ts`: vista base, vista con canonical, og:title y og:description, conteos numéricos en el XLSX, "volver a rastrear" como texto, y lista de encabezados solo con la columna Encabezados.
- [x] 2.3 Repartir los anchos del PDF según el catálogo y aplicar los colores por id de columna. Verificar con una prueba que los anchos suman el ancho útil con 2, 6 y 18 columnas, y abriendo los tres PDF: ninguna columna se corta y Estado y `og:url` conservan su color.

## 3. Tabla y selector

- [x] 3.1 Crear `components/PageAttributeCell.tsx` con una celda por columna, según la decisión 2 del diseño. Verificar con `tsc --noEmit` que quitar una celda del mapa produce error, y a mano que una canonical relativa y un valor `javascript:` salen como texto sin enlace.
- [x] 3.2 Pintar el encabezado y las filas de `components/SiteDetailsTabs.tsx` a partir de las columnas activas, con Acción al final para quien puede editar y `OgUrlSummary` solo con `og:url` activa. Verificar que al entrar se ven URL, Título, Descripción, Idiomas, Encabezados, Estado y Acción, sin columna ni resumen de `og:url`.
- [x] 3.3 Crear `components/PageAttributeSelector.tsx` con casillas por grupo, "Aplicar" y "Volver a la base", y agregar sus llaves de i18n en es y en. Verificar a mano los escenarios de selección, vista temporal y regreso de `specs/site-pages-attributes/spec.md`, también con teclado y en ancho móvil.
- [x] 3.4 Pasar las columnas aplicadas a `components/ExportPagesMenu.tsx` y mostrar el aviso del PDF cuando pasen de `PDF_COMFORTABLE_COLUMNS`. Verificar que con 8 columnas no aparece, que con 9 aparece y permite exportar a PDF, y que las casillas marcadas sin aplicar no se exportan.

## 4. Verificación integral

- [x] 4.1 Ejecutar `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build` en `seoaudit/apps/web`. Verificar que el cambio no agrega errores y que `jspdf` y `exceljs` siguen fuera del bundle inicial.
- [x] 4.2 Recorrer el caso de uso completo en un sitio real con más de 10 páginas: aplicar canonical, og:title y og:description, pasar a la página 2 del paginador y exportar a PDF y XLSX. Verificar que los dos archivos tienen todas las páginas y solo esas columnas más la URL.
- [x] 4.3 Abrir un sitio rastreado antes del 2 de noviembre de 2026, o simularlo quitando `bodyText` en una copia local, y aplicar enlaces internos y tipos de schema. Verificar que la tabla, el PDF y el XLSX piden volver a rastrear en lugar de mostrar 0.

## Workflow follow-up

- Archivar `pages-table-pagination-export` antes que este cambio: sus specs contienen los requisitos que aquí se modifican.
