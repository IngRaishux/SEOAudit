## MODIFIED Requirements

### Requirement: Límite diario alcanzado
Cuando el visitante intenta usar una herramienta gratuita con su cupo diario agotado, el sistema SHALL enviar un evento de límite alcanzado que indique la herramienta: `crawl` (análisis), `suggestions` (sugerencias con IA) o `llms_txt` (generador de llms.txt). El evento MUST enviarse como máximo una vez por herramienta en cada carga de la página.

#### Scenario: Análisis sin cupo
- **WHEN** un visitante sin análisis disponibles intenta lanzar uno
- **THEN** se envía el evento de límite alcanzado con la herramienta `crawl`

#### Scenario: Intentos repetidos
- **WHEN** el mismo visitante vuelve a intentarlo sin recargar la página
- **THEN** no se envía un segundo evento de límite alcanzado para `crawl`

#### Scenario: Sugerencias sin cupo
- **WHEN** un visitante sin sugerencias disponibles pulsa generar una
- **THEN** se envía el evento de límite alcanzado con la herramienta `suggestions`

#### Scenario: Cupo de sugerencias agotado en el servidor
- **WHEN** el servidor rechaza una sugerencia porque el cupo de sugerencias se agotó
- **THEN** se envía el evento de límite alcanzado con la herramienta `suggestions`, salvo que ya se hubiera enviado en esa carga de la página

#### Scenario: Generador de llms.txt sin cupo
- **WHEN** el servidor rechaza un llms.txt por el límite del visitante o el global
- **THEN** se envía el evento de límite alcanzado con la herramienta `llms_txt`

### Requirement: Acciones medidas en la política de privacidad
La política de privacidad (ES y EN) SHALL enumerar las acciones medidas: iniciar, completar o no completar un análisis gratuito, alcanzar el límite diario, generar una sugerencia con IA, pedir el reporte por correo, pulsar una invitación a mejorar, registrarse desde la página de agencias, usar la calculadora de ahorro, enviar el formulario de contacto, usar una herramienta gratuita, generar un llms.txt, y empezar y terminar el registro. MUST aclarar que no se envían nombre, correo, sitio analizado, textos escritos, mensaje ni cifras de la calculadora.

#### Scenario: Lectura de la política
- **WHEN** un visitante abre la política de privacidad en español o en inglés
- **THEN** el apartado de medición lista todas las acciones que se envían a la analítica y aclara que no incluyen el sitio analizado, lo escrito en las herramientas, sus datos personales ni las cifras de la calculadora

## ADDED Requirements

### Requirement: Uso de una herramienta gratuita
La primera vez que el visitante usa una herramienta del navegador en cada carga de la página (escribir en el simulador SERP o en el contador, o cambiar una opción del generador de robots.txt), el sistema SHALL enviar un evento de uso con el identificador de la herramienta: `serp_simulator`, `character_counter` o `robots_txt`. El evento MUST NOT incluir lo escrito.

#### Scenario: Varios cambios en el simulador
- **WHEN** un visitante con consentimiento escribe varias veces en el simulador SERP
- **THEN** se envía un solo evento de uso con la herramienta `serp_simulator`, sin el texto

### Requirement: llms.txt generado
Cuando el servidor entrega un llms.txt, el sistema SHALL enviar un evento de llms.txt generado que indique si se usó la IA o el respaldo y si el visitante aceptó recibir consejos. El evento MUST NOT incluir la URL, el dominio ni el correo.

#### Scenario: Generado con IA
- **WHEN** un visitante con consentimiento de analítica recibe un llms.txt redactado por la IA
- **THEN** se envía el evento de llms.txt generado con el modo `ai` y sin la URL ni el correo
