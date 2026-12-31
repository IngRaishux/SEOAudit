# llms-txt-generator Specification

## Purpose
Generar con IA el llms.txt de un sitio público a partir de unas pocas páginas rastreadas, a cambio del correo del visitante y dentro de límites diarios.

## Requirements

### Requirement: Generar el llms.txt de un sitio
A partir de la URL de un sitio público, el generador SHALL rastrear como máximo 10 páginas del mismo host, sin renderizado, y pedir a la IA el resumen del sitio, las secciones y una descripción breve por enlace. El resultado MUST seguir el formato de llms.txt (título, resumen y secciones de enlaces) y escribirse en el idioma del sitio.

#### Scenario: Sitio válido
- **WHEN** un visitante introduce la URL de un sitio público con sitemap, su correo y supera la verificación
- **THEN** ve el progreso del rastreo y, al terminar, el llms.txt completo del sitio

#### Scenario: URL no pública
- **WHEN** un visitante introduce una URL de una red privada o con un puerto no estándar
- **THEN** el generador rechaza la URL con el mismo error que el analizador gratuito y no rastrea nada

### Requirement: Correo obligatorio
Para generar un llms.txt el visitante SHALL escribir su correo y MAY aceptar recibir consejos con una casilla que empieza sin marcar. El sistema MUST guardar el correo, el dominio, el idioma, el origen (generador de llms.txt) y el consentimiento, sin duplicar el contacto si ya existía para ese correo y dominio. Sin el consentimiento, el contacto MUST caducar como los del reporte gratuito.

#### Scenario: Sin correo
- **WHEN** un visitante pulsa generar con el correo vacío o mal escrito
- **THEN** el formulario muestra el error junto al campo y no se envía nada

#### Scenario: Contacto repetido
- **WHEN** el mismo correo genera otra vez el llms.txt del mismo dominio
- **THEN** se actualiza el contacto existente en lugar de crear otro

### Requirement: Límites del generador
Generar un llms.txt SHALL requerir superar la verificación anti-bots. Cada visitante MUST poder generar como máximo 2 al día UTC, y el sitio como máximo 100 al día entre todos los visitantes. Las páginas rastreadas MUST descontarse del cupo diario de rastreo del analizador gratuito. Un intento que falla antes de llamar a la IA MUST NOT contar en los límites del generador.

#### Scenario: Límite del visitante
- **WHEN** un visitante que ya generó 2 llms.txt hoy pide otro
- **THEN** recibe un aviso de límite con la hora en que se renueva y no se rastrea nada

#### Scenario: Límite global
- **WHEN** el sitio ya generó 100 llms.txt hoy
- **THEN** el siguiente visitante recibe el aviso de límite aunque no haya usado el suyo

#### Scenario: Rastreo fallido
- **WHEN** el rastreo del sitio falla
- **THEN** el visitante ve el error y su cupo del generador no cambia

#### Scenario: Ninguna página rastreada
- **WHEN** el sitio tiene sitemap, pero no se puede rastrear ninguna de sus páginas
- **THEN** el visitante ve el error y no cambian ni su cupo del generador ni su cupo de rastreo

#### Scenario: Generación interrumpida
- **WHEN** el servidor corta la generación antes de terminar y el visitante sigue consultando el progreso
- **THEN** ve el error y recupera su uso del generador una sola vez, aunque lo consulte varias veces o a la vez

### Requirement: Respaldo sin IA
Si la IA no responde o devuelve algo no válido, el generador SHALL entregar el llms.txt armado solo con los títulos y descripciones de las páginas rastreadas, indicarlo con un aviso breve y devolver al visitante su uso del día.

#### Scenario: La IA falla
- **WHEN** la IA no responde a tiempo
- **THEN** el visitante recibe el llms.txt sin IA con el aviso y su cupo del generador no se descuenta

### Requirement: Resultado privado y temporal
El resultado SHALL poder consultarlo solo el visitante que lo pidió, y MUST borrarse a la hora. El llms.txt MUST mostrarse completo y poder copiarse y descargarse como `llms.txt`. El sitio analizado MUST NOT guardarse como sitio de ninguna organización.

#### Scenario: Otro visitante
- **WHEN** otro navegador consulta el resultado con el mismo identificador
- **THEN** recibe un error de acceso y no ve el archivo

#### Scenario: Descargar
- **WHEN** el visitante pulsa descargar
- **THEN** el navegador descarga `llms.txt` con el mismo contenido que se muestra

### Requirement: Generador apagado
Con las herramientas gratuitas desactivadas, la página del generador SHALL seguir publicada con su texto, pero MUST NOT mostrar el formulario y la API MUST responder 404.

#### Scenario: FREE_TOOLS_ENABLED apagado
- **WHEN** las herramientas gratuitas están desactivadas y un visitante abre el generador
- **THEN** ve el título, el texto y la llamada a la auditoría, sin el formulario
