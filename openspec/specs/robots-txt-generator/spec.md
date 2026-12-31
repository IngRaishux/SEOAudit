# robots-txt-generator Specification

## Purpose
Generar en el navegador un robots.txt con reglas para los bots de IA, rutas excluidas y sitemap, listo para copiar o descargar.

## Requirements

### Requirement: Reglas para bots de IA
El generador SHALL listar los rastreadores de IA conocidos (al menos GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, CCBot, Bytespider y meta-externalagent) y permitir elegir para cada uno si se permite o se bloquea. Por defecto todos MUST empezar permitidos.

#### Scenario: Bloquear un bot
- **WHEN** un visitante marca GPTBot como bloqueado
- **THEN** el robots.txt generado incluye un grupo `User-agent: GPTBot` con `Disallow: /`

#### Scenario: Valores por defecto
- **WHEN** un visitante abre el generador sin cambiar nada
- **THEN** ningún bot de IA aparece bloqueado

### Requirement: Rutas excluidas y sitemap
El generador SHALL permitir añadir rutas excluidas para todos los rastreadores y la URL del sitemap. Las rutas MUST empezar por `/`; el sitemap MUST ser una URL absoluta `http` o `https`. Un valor no válido MUST mostrar el error junto al campo y no entrar en el archivo.

#### Scenario: Ruta excluida
- **WHEN** un visitante añade `/admin`
- **THEN** el grupo `User-agent: *` incluye `Disallow: /admin`

#### Scenario: Sitemap no válido
- **WHEN** un visitante escribe `sitemap.xml` como sitemap
- **THEN** el campo muestra el error y el archivo no incluye la línea `Sitemap`

### Requirement: Copiar y descargar el robots.txt
El archivo generado SHALL mostrarse completo, actualizarse al cambiar cualquier opción, y poder copiarse al portapapeles y descargarse como `robots.txt`. Todo MUST ocurrir en el navegador.

#### Scenario: Descarga
- **WHEN** un visitante pulsa descargar
- **THEN** el navegador descarga un archivo `robots.txt` con el mismo contenido que se muestra
