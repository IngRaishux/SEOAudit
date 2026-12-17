# Spec Delta

## MODIFIED Requirements

### Requirement: Columnas de la tabla de páginas
Al abrir un sitio, la tabla de páginas SHALL mostrar la vista base, con estas columnas en este orden: URL, Título, Descripción, Idiomas, Encabezados, Estado y Acción. La columna Acción SHALL mostrarse solo a usuarios con permiso para editar contenido. El usuario SHALL poder sustituir las columnas de la vista base por otros atributos (ver `site-pages-attributes`).

#### Scenario: Orden de columnas
- **WHEN** un miembro con permiso para editar abre la pestaña "Páginas" de un sitio con páginas rastreadas
- **THEN** el encabezado de la tabla muestra URL, Título, Descripción, Idiomas, Encabezados, Estado y Acción, en ese orden

#### Scenario: og:url fuera de la vista base
- **WHEN** un miembro abre la pestaña "Páginas" sin haber aplicado atributos
- **THEN** la tabla no muestra la columna og:url
