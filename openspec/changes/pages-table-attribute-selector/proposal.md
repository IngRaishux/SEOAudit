# Proposal

## Why

La pestaña "Páginas" muestra siempre las mismas columnas, aunque el crawl ya guarda muchos más datos (canonical, robots, Open Graph, enlaces, imágenes y datos estructurados). Para revisar o compartir un aspecto concreto, por ejemplo canonical, `og:title` y `og:description`, no hay forma de verlo en la tabla ni de exportar solo eso.

## What Changes

- **Vista base**: la tabla abre con URL, Título, Descripción, Idiomas, Encabezados, Estado y Acción. `og:url` deja de ser columna fija y pasa a ser un atributo elegible.
- **Selector de atributos**: un control sobre la tabla permite marcar atributos y aplicarlos. Los grupos son:
  - Base: Título, Descripción, Idiomas, Encabezados y Estado.
  - Indexación: canonical, robots e idioma del HTML.
  - Open Graph: `og:title`, `og:description`, `og:image` y `og:url`.
  - Contenido: enlaces internos, enlaces externos, imágenes e imágenes sin texto alt.
  - Datos estructurados: tipos de schema.
- **Vista temporal**: al aplicar, una tabla con la URL y los atributos elegidos sustituye a la base. No se guarda: al recargar vuelve la base, y también se puede volver con un botón.
- **Exportación según la vista**: el PDF y el XLSX contienen solo las columnas de la vista activa, con todas las páginas del sitio. Con más de 8 columnas se avisa que el PDF puede ser difícil de leer y se sugiere XLSX.
- **Aviso de `og:url`**: el resumen sobre la tabla se muestra solo cuando la columna `og:url` está activa.

**Fuera de alcance**:

- Cambiar lo que extrae o guarda el crawl (palabras, H1 y H2 por separado, plugin SEO, error de rastreo, Twitter Cards, cabeceras HTTP).
- Guardar la selección en el navegador o en la cuenta, o crear vistas con nombre.
- Reordenar columnas, o filtrar y ordenar filas.
- Diagnósticos nuevos: los atributos muestran su valor, sin marcarlo como problema, salvo los avisos que ya existen para idiomas y `og:url`.

## Capabilities

### New Capabilities

- `site-pages-attributes`: elegir qué atributos de las páginas rastreadas se consultan en la tabla. Cubre los atributos disponibles, la vista temporal y el significado de cada valor.

### Modified Capabilities

- `site-pages-view`: las columnas fijas pasan a ser las de la vista base.
- `site-pages-export`: las columnas exportadas dependen de la vista activa, y la lista de encabezados del XLSX sale solo con la columna Encabezados.

Las dos capacidades modificadas vienen del cambio `pages-table-pagination-export`, completo pero sin archivar. Hay que archivarlo antes que este.

## Impact

- **Web**:
  - `components/SiteDetailsTabs.tsx`: la tabla se pinta según las columnas activas.
  - `components/ExportPagesMenu.tsx`: recibe las columnas activas y muestra el aviso del PDF.
  - Nuevo componente de selector de atributos.
  - `lib/sitePages/`: catálogo de columnas, filas y exportación.
  - `lib/repositories/pageRepository.ts` y `app/sites/[siteId]/page.tsx`: consulta de conteos.
  - Nuevas llaves de i18n (es/en).
- **Crawler, modelos y API**: sin cambios.
- **Datos**: sin migración. En sitios rastreados antes del 2 de noviembre de 2026, los atributos de Contenido y Datos estructurados piden volver a rastrear.
- **Dependencias**: ninguna nueva.
