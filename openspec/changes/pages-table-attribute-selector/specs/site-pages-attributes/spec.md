# Spec Delta

## Purpose

Permite elegir qué atributos de las páginas rastreadas se muestran en la tabla de páginas de un sitio, para revisar o exportar solo los datos que interesan en cada momento.

## ADDED Requirements

### Requirement: Selector de atributos
La pestaña "Páginas" SHALL ofrecer, a cualquier miembro que pueda ver el sitio, un selector para marcar uno o más atributos. Los cambios en la selección SHALL afectar a la tabla solo al aplicarlos.

#### Scenario: Marcar sin aplicar
- **WHEN** el usuario marca canonical en el selector y no aplica la selección
- **THEN** la tabla sigue mostrando las mismas columnas

#### Scenario: Selección vacía
- **WHEN** no hay ningún atributo marcado
- **THEN** la acción de aplicar está deshabilitada

#### Scenario: Usuario sin permiso de edición
- **WHEN** un miembro que solo puede ver el sitio abre la pestaña "Páginas"
- **THEN** puede usar el selector de atributos

#### Scenario: Sitio sin páginas
- **WHEN** el sitio no tiene páginas rastreadas
- **THEN** el selector no se muestra

### Requirement: Atributos disponibles
El selector SHALL ofrecer estos atributos, agrupados: Título, Descripción, Idiomas, Encabezados y Estado (Base); canonical, robots e idioma del HTML (Indexación); og:title, og:description, og:image y og:url (Open Graph); enlaces internos, enlaces externos, imágenes e imágenes sin texto alt (Contenido); y tipos de schema (Datos estructurados).

#### Scenario: Combinar atributos de varios grupos
- **WHEN** el usuario marca Título, og:title y enlaces internos, y aplica
- **THEN** la tabla muestra esos tres atributos junto a la URL

### Requirement: Vista temporal con los atributos elegidos
Al aplicar una selección, la tabla SHALL sustituir las columnas actuales por la URL y los atributos elegidos, en el orden en que los lista el selector. La URL SHALL mostrarse siempre y no SHALL poder desmarcarse. La columna Acción SHALL conservarse para quien puede editar contenido.

#### Scenario: Sustituir la vista base
- **WHEN** el usuario aplica canonical, og:title y og:description
- **THEN** la tabla muestra URL, canonical, og:title y og:description, y deja de mostrar Título, Descripción, Idiomas, Encabezados y Estado

#### Scenario: Orden de las columnas
- **WHEN** el usuario marca primero og:title y después canonical, y aplica
- **THEN** canonical aparece antes que og:title, como en el selector

#### Scenario: Paginador al aplicar
- **WHEN** el usuario está en las filas 11 a 20 y aplica una selección
- **THEN** la tabla muestra los atributos elegidos para esas mismas filas

### Requirement: Volver a la vista base
Mientras la vista temporal esté activa, la pestaña SHALL indicarlo y ofrecer una acción para volver a la vista base. La selección SHALL conservarse al cambiar de pestaña dentro del sitio y SHALL perderse al recargar la página.

#### Scenario: Volver con la acción
- **WHEN** la vista temporal está activa y el usuario elige volver a la base
- **THEN** la tabla muestra las columnas de la vista base y el selector queda sin atributos marcados

#### Scenario: Cambiar de pestaña
- **WHEN** el usuario aplica canonical, abre la pestaña "GEO" y vuelve a "Páginas"
- **THEN** la tabla sigue mostrando URL y canonical

#### Scenario: Recargar la página
- **WHEN** la vista temporal está activa y el usuario recarga la página
- **THEN** la tabla muestra la vista base

### Requirement: Valores de los atributos de texto
Los atributos canonical, robots, idioma del HTML y Open Graph SHALL mostrar el valor declarado por la página, o un guion (—) si no lo declara. Un valor SHALL enlazarse solo si es una URL web absoluta. Un texto largo SHALL recortarse visualmente, con el texto completo disponible al pasar el cursor.

#### Scenario: Página sin og:description
- **WHEN** una página tiene meta description pero no og:description
- **THEN** la columna og:description muestra "—"

#### Scenario: Canonical relativa
- **WHEN** la canonical de una página es "/hoteles"
- **THEN** la columna canonical muestra "/hoteles" como texto, sin enlace

### Requirement: Conteo de enlaces
Las columnas de enlaces internos y externos SHALL contar las URLs web distintas que enlaza la página. Son internos los enlaces al mismo host de la página y externos los demás. Los enlaces de teléfono y correo no SHALL contarse.

#### Scenario: Teléfono y correo
- **WHEN** una página enlaza a 3 páginas de su host, a 2 sitios externos, a un teléfono y a un correo
- **THEN** muestra 3 enlaces internos y 2 externos

#### Scenario: Enlace repetido
- **WHEN** una página enlaza 5 veces a la misma URL interna y a ninguna otra
- **THEN** muestra 1 enlace interno

#### Scenario: Página sin enlaces
- **WHEN** una página rastreada correctamente no tiene enlaces externos
- **THEN** la columna de enlaces externos muestra 0

### Requirement: Conteo de imágenes
La columna Imágenes SHALL contar las imágenes distintas de la página, y la columna de imágenes sin texto alt SHALL contar las que no tienen alt o lo tienen vacío. El conteo sin texto alt no SHALL presentarse como error, porque un alt vacío es válido en imágenes decorativas.

#### Scenario: Imágenes con y sin texto alt
- **WHEN** una página tiene 4 imágenes distintas, una sin alt y otra con alt vacío
- **THEN** muestra 4 imágenes y 2 imágenes sin texto alt, sin distintivo de problema

### Requirement: Tipos de schema
La columna de tipos de schema SHALL listar sin repetir los tipos que declara el JSON-LD de la página, incluidos los agrupados en `@graph`. No SHALL incluir los tipos anidados en propiedades de otra entidad. Si no hay ninguno, SHALL mostrar un guion (—).

#### Scenario: Varios bloques
- **WHEN** una página declara un Hotel con una dirección PostalAddress y, en otro bloque, un WebSite
- **THEN** la columna muestra "Hotel, WebSite"

#### Scenario: JSON-LD inválido
- **WHEN** el único bloque JSON-LD de la página no se puede interpretar
- **THEN** la columna muestra "—"

### Requirement: Atributos sin datos del rastreo
Cuando el sitio se rastreó antes de que se capturara un atributo, su columna SHALL indicar que hay que volver a rastrear, y no SHALL mostrar 0 ni un guion. Cuando la página no se pudo leer durante el rastreo, los conteos y los tipos de schema SHALL mostrar un guion (—).

#### Scenario: Sitio anterior a la captura de enlaces
- **WHEN** el usuario aplica enlaces internos en un sitio rastreado antes de que se capturaran los enlaces
- **THEN** la columna pide volver a rastrear el sitio

#### Scenario: Página que no se pudo leer
- **WHEN** el rastreo de una página falló y el usuario aplica imágenes
- **THEN** la columna Imágenes de esa página muestra "—"

### Requirement: Resumen de og:url según la vista
El resumen de páginas con problemas de og:url SHALL mostrarse sobre la tabla solo cuando la columna og:url esté activa, y SHALL considerar todas las páginas de la vista.

#### Scenario: Vista base
- **WHEN** hay páginas sin og:url y la tabla muestra la vista base
- **THEN** el resumen de og:url no se muestra

#### Scenario: Columna og:url activa
- **WHEN** hay 3 páginas sin og:url y el usuario aplica og:url
- **THEN** el resumen indica 3 páginas sin og:url y cada celda afectada muestra su aviso
