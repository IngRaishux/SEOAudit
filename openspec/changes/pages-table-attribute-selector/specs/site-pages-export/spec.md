# Spec Delta

## MODIFIED Requirements

### Requirement: Contenido exportado
Ambos formatos SHALL incluir todas las páginas de la vista, sin importar la página o el tamaño elegidos en el paginador. SHALL usar las columnas de la vista activa, sea la base o la de atributos elegidos, en el mismo orden y con los mismos valores que la tabla, incluida la regla de respaldo de la descripción. La columna Acción SHALL omitirse.

#### Scenario: Export con paginador en otra página
- **WHEN** un sitio tiene 37 páginas, el usuario está en la página 2 del paginador y exporta
- **THEN** el archivo contiene las 37 páginas

#### Scenario: Sin columna Acción
- **WHEN** un usuario con permiso de edición exporta
- **THEN** el archivo no contiene la columna Acción

#### Scenario: Export de la vista base
- **WHEN** el usuario exporta sin haber aplicado atributos
- **THEN** el archivo contiene URL, Título, Descripción, Idiomas, Encabezados y Estado, en ese orden

#### Scenario: Export de los atributos elegidos
- **WHEN** el usuario aplica canonical, og:title y og:description, y exporta
- **THEN** el archivo contiene solo URL, canonical, og:title y og:description

#### Scenario: Atributos marcados sin aplicar
- **WHEN** la vista base está activa, el usuario marca canonical sin aplicar y exporta
- **THEN** el archivo contiene las columnas de la vista base

### Requirement: Formato del PDF
El PDF SHALL presentarse como la tabla de la aplicación:
- orientación horizontal y una cabecera con la URL del sitio, la fecha de exportación y el número de páginas;
- encabezados de columna repetidos en cada hoja;
- el Estado, si está en la vista, con el color de su distintivo (verde 200, rojo 4xx/5xx, azul otros);
- los Idiomas, si están en la vista, como texto con sus códigos y una marca de problema;
- los Encabezados, si están en la vista, como conteo;
- las columnas repartidas en el ancho de la hoja, sin cortar ninguna.

#### Scenario: Estado con color
- **WHEN** una página tiene estado 404 y la vista incluye Estado
- **THEN** en el PDF su celda de Estado aparece con el color de error

#### Scenario: Tabla de varias hojas
- **WHEN** las filas no caben en una hoja
- **THEN** cada hoja del PDF repite los encabezados de columna

#### Scenario: Vista de pocas columnas
- **WHEN** el usuario exporta a PDF una vista con URL y canonical
- **THEN** las dos columnas ocupan el ancho de la hoja

### Requirement: Formato del XLSX
El XLSX SHALL tener una hoja con una fila de encabezado fija y una fila por página. El Estado y los conteos SHALL ser numéricos y los textos SHALL ir completos. Si la vista incluye Encabezados, SHALL incluir además una columna con la lista completa de encabezados de la página.

#### Scenario: Valores completos
- **WHEN** una página tiene una descripción de 300 caracteres y la vista incluye Descripción
- **THEN** la celda de Descripción del XLSX contiene los 300 caracteres

#### Scenario: Conteos numéricos
- **WHEN** una página tiene 12 enlaces internos y la vista incluye esa columna
- **THEN** la celda del XLSX contiene el número 12

#### Scenario: Vista sin Encabezados
- **WHEN** el usuario exporta a XLSX una vista con URL y canonical
- **THEN** el archivo no contiene la columna con la lista de encabezados

## ADDED Requirements

### Requirement: Aviso de PDF con muchas columnas
Cuando la vista activa tenga más de 8 columnas exportables, contando la URL, la acción de exportar SHALL avisar que el PDF puede ser difícil de leer y sugerir XLSX. El aviso no SHALL impedir exportar a PDF.

#### Scenario: Más de 8 columnas
- **WHEN** la vista tiene la URL y 8 atributos, y el usuario abre la acción de exportar
- **THEN** ve el aviso con la sugerencia de usar XLSX y puede elegir PDF de todos modos

#### Scenario: Hasta 8 columnas
- **WHEN** la vista tiene la URL y 7 atributos
- **THEN** la acción de exportar no muestra el aviso
