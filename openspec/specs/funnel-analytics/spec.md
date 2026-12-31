# funnel-analytics Specification

## Purpose
Define qué acciones del embudo público (análisis gratuito y registro) se envían a la analítica, con qué parámetros y bajo qué límites de consentimiento y privacidad, para ver dónde se pierden los visitantes.

## Requirements

### Requirement: Límites comunes de los eventos del embudo
Los eventos del embudo SHALL enviarse solo si el visitante aceptó la analítica. Ningún evento MUST incluir la URL analizada, la URL de una página del sitio analizado, el nombre, el correo ni otro dato que identifique al visitante, y todos MUST llevar la URL limpia de la página pública donde ocurren.

#### Scenario: Sin consentimiento
- **WHEN** un visitante que rechazó la analítica, o que aún no decide, completa un análisis gratuito
- **THEN** no se envía ningún evento

#### Scenario: Sin datos del sitio analizado
- **WHEN** se envía cualquier evento del embudo
- **THEN** sus parámetros no contienen la URL ni el dominio del sitio analizado

### Requirement: Análisis gratuito completado
Cuando un análisis gratuito termina con resultados, el sistema SHALL enviar un evento de análisis completado con el origen desde el que se lanzó (`hero`, `final`, `section` o `content`) y el número de páginas analizadas.

#### Scenario: Análisis lanzado desde el hero
- **WHEN** un visitante con consentimiento lanza un análisis desde el hero y el análisis termina con 18 páginas
- **THEN** se envía el evento de análisis completado con origen `hero` y 18 páginas

#### Scenario: Un evento por análisis
- **WHEN** termina un análisis
- **THEN** el evento de análisis completado se envía una sola vez, aunque los resultados se sigan mostrando

### Requirement: Análisis gratuito fallido
Cuando un análisis gratuito no puede iniciarse o termina con error, el sistema SHALL enviar un evento de análisis fallido con el código del error. Los errores de validación de la URL en el navegador, el servicio desactivado y el cupo agotado MUST NOT enviar este evento.

#### Scenario: Sitio sin sitemap
- **WHEN** el análisis termina con el error `NO_SITEMAP`
- **THEN** se envía el evento de análisis fallido con el código `NO_SITEMAP`

#### Scenario: URL mal escrita
- **WHEN** el visitante envía un texto que no es una URL válida
- **THEN** no se envía el evento de análisis fallido

#### Scenario: Cupo agotado
- **WHEN** el análisis no se inicia porque el visitante agotó su cupo diario
- **THEN** no se envía el evento de análisis fallido, sino el de límite alcanzado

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

### Requirement: Sugerencia con IA generada
Cuando el visitante recibe una sugerencia con IA en el analizador gratuito, el sistema SHALL enviar un evento de sugerencia generada, sin la URL de la página sugerida ni el texto sugerido.

#### Scenario: Sugerencia recibida
- **WHEN** un visitante pide una sugerencia y el servidor la devuelve
- **THEN** se envía el evento de sugerencia generada

#### Scenario: Sugerencia con error
- **WHEN** la sugerencia falla por un error de la IA
- **THEN** no se envía el evento de sugerencia generada

### Requirement: Inicio del registro
Cuando el visitante envía el formulario de registro con los datos válidos, o pulsa registrarse con Google, el sistema SHALL enviar un evento de inicio de registro con el método (`email` o `google`), antes de saber si el alta termina. El evento de alta completada (`sign_up`) se mantiene como está.

#### Scenario: Registro con correo
- **WHEN** un visitante envía el formulario de registro con todos los campos válidos
- **THEN** se envía el evento de inicio de registro con el método `email`
- **AND** si el alta termina, se envía después `sign_up` con el método `email`

#### Scenario: Formulario con errores
- **WHEN** el visitante envía el formulario con un campo inválido
- **THEN** no se envía el evento de inicio de registro

#### Scenario: Registro con Google
- **WHEN** el visitante pulsa registrarse con Google
- **THEN** se envía el evento de inicio de registro con el método `google` antes de salir hacia Google

### Requirement: Acciones medidas en la política de privacidad
La política de privacidad (ES y EN) SHALL enumerar las acciones medidas: análisis gratuito (inicio, fin o fallo), límite diario, sugerencia con IA, reporte por correo, invitación a mejorar, registro desde agencias, calculadora de ahorro, formulario de contacto, uso de una herramienta gratuita, llms.txt generado, e inicio y fin del registro. MUST aclarar que no se envían nombre, correo, sitio analizado, textos escritos, mensaje ni cifras de la calculadora.

#### Scenario: Lectura de la política
- **WHEN** un visitante abre la política de privacidad en español o en inglés
- **THEN** el apartado de medición lista todas las acciones que se envían a la analítica y aclara que no incluyen el sitio analizado, lo escrito en las herramientas, sus datos personales ni las cifras de la calculadora

### Requirement: Reporte por correo solicitado
Cuando el servidor confirma el envío del reporte del análisis gratuito, el sistema SHALL enviar un evento de reporte solicitado que indique si el visitante aceptó recibir consejos. El evento MUST NOT incluir el correo ni el dominio.

#### Scenario: Reporte enviado
- **WHEN** un visitante con consentimiento de analítica pide el reporte y el servidor lo envía
- **THEN** se envía el evento de reporte solicitado con el consentimiento de marketing, sin el correo

#### Scenario: Envío fallido
- **WHEN** el servidor no puede enviar el reporte
- **THEN** no se envía el evento de reporte solicitado

### Requirement: Clic en una invitación a mejorar
Cuando el visitante pulsa una acción de una invitación a mejorar del analizador gratuito, el sistema SHALL enviar un evento de clic de mejora. El evento MUST indicar el lugar (`limit` para el aviso de páginas, `geo` para la vista previa GEO o `suggestion` para las sugerencias bloqueadas) y la acción (`plans` o `register`).

#### Scenario: Ver planes desde el aviso de límite
- **WHEN** el visitante pulsa "Ver planes" en el aviso de páginas no analizadas
- **THEN** se envía el evento de clic de mejora con lugar `limit` y acción `plans`

### Requirement: Clic en registrarse desde la página de agencias
Cuando un visitante sin sesión pulsa "Crear cuenta gratis" en la página de agencias, el sistema SHALL enviar un evento de clic de agencias que indique el lugar: `hero`, `plan` o `final`.

#### Scenario: Acción del hero
- **WHEN** un visitante con consentimiento pulsa "Crear cuenta gratis" en el hero de `/agencias`
- **THEN** se envía el evento de clic de agencias con lugar `hero`

#### Scenario: Usuario con sesión
- **WHEN** un usuario autenticado pulsa "Ir al panel" en la página de agencias
- **THEN** no se envía el evento de clic de agencias

### Requirement: Uso de la calculadora de ahorro
La primera vez que el visitante cambia un valor de la calculadora de ahorro en cada carga de la página, el sistema SHALL enviar un evento de uso de la calculadora. El evento MUST NOT incluir los valores escritos ni el resultado.

#### Scenario: Varios cambios
- **WHEN** un visitante cambia tres valores de la calculadora
- **THEN** se envía un solo evento de uso de la calculadora, sin cifras

### Requirement: Mensaje de contacto enviado
Cuando el servidor confirma el envío de un mensaje del formulario de contacto, el sistema SHALL enviar un evento de contacto enviado. El evento MUST NOT incluir el nombre, el correo ni el mensaje.

#### Scenario: Mensaje enviado
- **WHEN** un visitante con consentimiento de analítica envía el formulario y el servidor confirma el envío
- **THEN** se envía el evento de contacto enviado sin parámetros con datos del visitante

#### Scenario: Envío rechazado
- **WHEN** el servidor rechaza el envío por límite o por fallo del correo
- **THEN** no se envía el evento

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
