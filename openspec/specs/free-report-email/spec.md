# free-report-email Specification

## Purpose
Permite que el visitante del analizador gratuito reciba por correo el reporte PDF de su análisis, y guarda ese contacto con su consentimiento para poder volver a escribirle.

## Requirements

### Requirement: Exportar el análisis por correo
Con un análisis gratuito terminado, los resultados SHALL mostrar un botón "Exportar". Al pulsarlo se MUST pedir un correo y, de forma opcional, el permiso para recibir consejos. El PDF MUST enviarse solo por correo: no se descarga en el navegador.

#### Scenario: Pedir el reporte
- **WHEN** un visitante con un análisis terminado pulsa "Exportar", escribe `ana@ejemplo.com` y envía
- **THEN** recibe en ese correo un mensaje con el reporte PDF adjunto
- **AND** el formulario confirma el envío y nombra el correo

#### Scenario: Correo mal escrito
- **WHEN** el visitante escribe `ana@` y envía
- **THEN** el campo muestra el error con la validación propia de la aplicación y no se envía nada

#### Scenario: Sin análisis terminado
- **WHEN** el análisis aún está en curso o falló
- **THEN** no se muestra el botón "Exportar"

### Requirement: Contenido del reporte
El reporte SHALL incluir el dominio analizado, la fecha, cuántas páginas se analizaron y cuántas tiene el sitemap, y el número de páginas con problemas. Por cada página MUST listar la URL, el estado HTTP y los problemas detectados, con los mismos criterios que la tabla de resultados. El reporte MUST estar en el idioma de la página desde la que se pidió.

#### Scenario: Reporte de un sitio con 20 de 148 páginas
- **WHEN** se envía el reporte de un análisis de 20 páginas de un sitemap de 148
- **THEN** el PDF indica "20 de 148 páginas" y lista las 20 páginas con sus problemas

#### Scenario: Reporte en inglés
- **WHEN** el visitante lo pide desde `/en`
- **THEN** el PDF y el correo están en inglés

### Requirement: Datos del reporte desde el servidor
El reporte SHALL armarse con los resultados que guarda el servidor para el análisis del visitante, nunca con datos enviados por el navegador. Solo el visitante que lanzó el análisis MUST poder pedir su reporte, y solo mientras el análisis siga disponible.

#### Scenario: Análisis de otro visitante
- **WHEN** se pide el reporte de un análisis con una sesión de otro visitante
- **THEN** la petición se rechaza y no se envía ningún correo

#### Scenario: Análisis caducado
- **WHEN** se pide el reporte después de que el análisis dejó de estar disponible
- **THEN** el formulario indica que el análisis caducó e invita a repetirlo

### Requirement: Límites de envío del reporte
Cada análisis SHALL admitir un solo envío del reporte, y cada visitante como máximo 3 envíos por día UTC. Un envío fallido MUST NOT contar para ninguno de los dos límites.

#### Scenario: Segundo envío del mismo análisis
- **WHEN** el visitante ya recibió el reporte de un análisis y lo pide otra vez a otro correo
- **THEN** la petición se rechaza con un mensaje que indica que ya se envió

#### Scenario: Cuarto reporte del día
- **WHEN** un visitante que ya envió 3 reportes hoy pide uno nuevo de otro análisis
- **THEN** la petición se rechaza con un mensaje que indica cuándo se renueva el límite

#### Scenario: Fallo del correo
- **WHEN** el servidor de correo rechaza el envío
- **THEN** el formulario muestra un error y el visitante puede volver a intentarlo con el mismo análisis

### Requirement: Contacto guardado con consentimiento
Al enviar el reporte, el sistema SHALL guardar el correo, el dominio analizado, el idioma, la fecha y si el visitante aceptó recibir consejos. La casilla de consentimiento MUST empezar sin marcar. Pedir el reporte MUST NOT suscribir a nadie a correos de marketing sin esa casilla. Si el mismo correo pide otro reporte del mismo dominio, se MUST actualizar el registro existente, sin duplicarlo.

#### Scenario: Sin marcar la casilla
- **WHEN** el visitante pide el reporte sin marcar la casilla
- **THEN** su contacto se guarda con el consentimiento de marketing en falso

#### Scenario: Con la casilla marcada
- **WHEN** el visitante marca la casilla y pide el reporte
- **THEN** su contacto se guarda con el consentimiento de marketing y la fecha en que lo dio

#### Scenario: Mismo correo y dominio
- **WHEN** el mismo correo pide otro reporte del mismo dominio otro día
- **THEN** existe un solo registro para ese correo y dominio, con la fecha actualizada

### Requirement: Correo del reporte sin SMTP
Si el servidor no tiene correo configurado, la petición del reporte SHALL fallar con un error claro, y MUST NOT guardar el contacto ni descontar los límites.

#### Scenario: Entorno sin SMTP
- **WHEN** se pide un reporte en un entorno sin SMTP configurado
- **THEN** el formulario muestra que no se pudo enviar el reporte y no queda ningún contacto guardado
