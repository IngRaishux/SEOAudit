# landing-hero-analyzer Specification

## Purpose
Formulario de URL del hero y de la llamada final de la landing: cómo se ve, cómo valida la URL y cómo entrega el análisis al analizador gratuito de la sección `#free-tools`.

## Requirements

### Requirement: Formulario de URL en el hero
Para un visitante sin sesión, con las herramientas gratuitas activas, el hero de `/` y `/en` SHALL mostrar, en una columna centrada: insignia, el único `h1` de la página, subtítulo, un campo de URL unido al botón "Analizar gratis", tres reductores de fricción ("Sin registro", "Sin tarjeta", "Resultados en minutos") y un enlace secundario a "Cómo funciona".

#### Scenario: Visitante abre la landing
- **WHEN** un visitante sin sesión abre `/`
- **THEN** el hero muestra el titular "Haz que Google y ChatGPT entiendan tu sitio"
- **AND** muestra el campo de URL con el botón "Analizar gratis" y los tres reductores de fricción
- **AND** no muestra "Iniciar sesión"

#### Scenario: HTML del servidor
- **WHEN** se solicita `/en` sin ejecutar JavaScript
- **THEN** el HTML contiene el titular, el subtítulo, la etiqueta del campo y los tres reductores de fricción en inglés

### Requirement: Validación de la URL antes de enviar
El formulario del hero SHALL validar la URL con las mismas reglas que el analizador gratuito. Si no es válida, MUST mostrar el error junto al campo, asociado a él para lectores de pantalla, y no iniciar el análisis.

#### Scenario: URL inválida
- **WHEN** el visitante escribe "hola" y pulsa "Analizar gratis"
- **THEN** ve el mismo mensaje de URL inválida que en el analizador gratuito, junto al campo del hero
- **AND** no se inicia ningún análisis ni se carga la verificación anti-bots

#### Scenario: Dominio sin protocolo
- **WHEN** el visitante escribe "tunegocio.com.mx"
- **THEN** el formulario lo acepta igual que el analizador gratuito

### Requirement: El hero entrega el análisis al analizador gratuito
Al enviar una URL válida desde el hero, la página SHALL desplazarse a la sección `#free-tools`, poner esa URL en el campo del analizador gratuito e iniciar el análisis con el flujo habitual: verificación anti-bots, cupo diario, progreso y resultados. Solo MUST existir un análisis en marcha a la vez.

#### Scenario: Análisis desde el hero
- **WHEN** un visitante con cupo escribe `https://ejemplo.com` en el hero y pulsa "Analizar gratis"
- **THEN** la página baja a `#free-tools`, el campo del analizador muestra `https://ejemplo.com` y aparece el progreso del rastreo

#### Scenario: Sin cupo
- **WHEN** un visitante sin cupo envía una URL desde el hero
- **THEN** la página baja a `#free-tools` y ve el mismo aviso de cupo agotado que daría el analizador

#### Scenario: Análisis ya en marcha
- **WHEN** hay un rastreo en curso y el visitante envía otra URL desde el hero
- **THEN** la página baja a `#free-tools` y el rastreo en curso continúa sin iniciarse uno nuevo

### Requirement: Envío antes de que cargue la página
Si el visitante envía el formulario del hero antes de que la página esté lista para interactuar, la URL SHALL conservarse en la dirección de la página y el analizador gratuito MUST iniciar el análisis con ella al estar listo, quitándola después de la dirección.

#### Scenario: Envío temprano
- **WHEN** el visitante envía `https://ejemplo.com` desde el hero antes de que termine de cargar el JavaScript
- **THEN** al terminar de cargar, el analizador gratuito inicia el análisis de `https://ejemplo.com`
- **AND** la dirección final de la página no contiene la URL analizada

### Requirement: Formulario en la llamada final
La llamada final de la landing SHALL mostrar el mismo formulario de URL que el hero, con el mismo comportamiento, en lugar de los botones de registro e inicio de sesión.

#### Scenario: Visitante al final de la página
- **WHEN** un visitante sin sesión llega a la llamada final
- **THEN** ve un campo de URL con el botón "Analizar gratis" y no ve "Iniciar sesión"

#### Scenario: Envío desde la llamada final
- **WHEN** el visitante envía una URL válida desde la llamada final
- **THEN** la página sube a `#free-tools` y el análisis se inicia con esa URL

### Requirement: Alternativa sin herramientas gratuitas
Si las herramientas gratuitas están desactivadas o falta la configuración de la verificación anti-bots, el hero y la llamada final SHALL mostrar "Empezar gratis" enlazando a `/register` en lugar del formulario, sin campos que no funcionen.

#### Scenario: Herramientas apagadas
- **WHEN** las herramientas gratuitas están desactivadas y un visitante abre `/`
- **THEN** el hero y la llamada final muestran "Empezar gratis" hacia `/register` y ningún campo de URL

### Requirement: Textos del hero traducidos
Todos los textos del formulario (titular, subtítulo, etiqueta y texto de ejemplo del campo, botón, reductores de fricción, enlace secundario y errores) SHALL salir del diccionario i18n y existir en español e inglés.

#### Scenario: Claves completas
- **WHEN** se comparan las claves de textos del hero en español e inglés
- **THEN** ambos idiomas tienen las mismas claves y ningún texto está vacío
