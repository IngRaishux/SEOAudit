# free-upsell Specification

## Purpose
Define las invitaciones a mejorar que ve el visitante dentro del analizador gratuito, en el momento de mayor intención, y cómo continúa con su sitio al crear la cuenta.

## Requirements

### Requirement: Aviso de páginas no analizadas
Cuando el sitemap del sitio tiene más URLs que las páginas analizadas, los resultados SHALL mostrar un aviso con ambas cifras ("Analizamos 20 de las 148 páginas de tu sitio") y las páginas restantes. El aviso MUST invitar a Pro con el precio "[precio a confirmar]" y ofrecer dos acciones: "Ver planes", que lleva a la sección de planes, y "Crear cuenta gratis".

#### Scenario: Sitemap mayor que el cupo
- **WHEN** termina un análisis de 20 páginas de un sitemap de 148
- **THEN** los resultados muestran "Analizamos 20 de las 148 páginas de tu sitio" y que quedan 128 sin analizar
- **AND** muestran el precio de Pro como "[precio a confirmar]", con "Ver planes" y "Crear cuenta gratis"

#### Scenario: Sitio completo
- **WHEN** el análisis cubrió todas las URLs del sitemap
- **THEN** no se muestra el aviso

### Requirement: Vista previa GEO bloqueada
Con un análisis terminado, los resultados SHALL mostrar un extracto del llms.txt y de los datos estructurados (JSON-LD) armados con las páginas analizadas. El extracto MUST estar desenfocado, MUST NOT poder seleccionarse ni leerse con un lector de pantalla, y MUST ir acompañado de la explicación de para qué sirve y de la invitación a Pro con "[precio a confirmar]" y "Ver planes".

#### Scenario: Vista previa tras el análisis
- **WHEN** termina un análisis
- **THEN** se ve un bloque desenfocado con el inicio del llms.txt y del JSON-LD de ese sitio, y el texto "Tu llms.txt y tus datos estructurados están listos"

#### Scenario: Contenido acotado
- **WHEN** el navegador recibe los datos de la vista previa
- **THEN** solo recibe un extracto limitado, no el llms.txt ni el JSON-LD completos

### Requirement: Sugerencias bloqueadas
En los resultados gratuitos, toda página que no sea la primera SHALL mostrar en lugar del botón de generar una invitación a crear una cuenta para desbloquear las sugerencias de todas las páginas.

#### Scenario: Página bloqueada
- **WHEN** el visitante elige la tercera página de sus resultados
- **THEN** ve "Crea tu cuenta gratis para generar sugerencias en todas tus páginas" con un enlace al registro, en lugar del botón de generar

### Requirement: URL precargada tras el registro
Al pulsar una invitación a crear cuenta del analizador, el navegador SHALL recordar la URL del sitio analizado en esa pestaña. Al terminar el alta, con correo o con Google, el rastreador de la app MUST mostrarla ya escrita una sola vez, sin lanzarla. La URL MUST usarse solo si es `http` o `https`.

#### Scenario: Registro desde el aviso de límite
- **WHEN** el visitante pulsa "Crear cuenta gratis" en el aviso de su análisis de `https://ejemplo.com` y termina el registro
- **THEN** al abrir el rastreador de su organización el campo ya contiene `https://ejemplo.com` y no se lanza ningún rastreo hasta que lo pida

#### Scenario: Valor recordado no válido
- **WHEN** el valor recordado en la pestaña es `javascript:alert(1)`
- **THEN** el rastreador abre con el campo vacío y descarta el valor

#### Scenario: Una sola vez
- **WHEN** el usuario ya vio su URL precargada en el rastreador y vuelve a abrirlo
- **THEN** el campo aparece vacío

### Requirement: Textos de mejora traducidos
Los avisos, la vista previa y las invitaciones de mejora SHALL mostrarse en el idioma de la página, y la plantilla del precio MUST ser "[precio a confirmar]" en español y "[price to be confirmed]" en inglés.

#### Scenario: Aviso en inglés
- **WHEN** termina un análisis lanzado desde `/en` con el sitemap mayor que el cupo
- **THEN** el aviso, sus botones y la plantilla del precio están en inglés
