# contact-form Specification

## Purpose
Formulario de contacto público que envía el mensaje por correo al buzón de SEObab sin guardarlo, protegido con Turnstile, un campo trampa y un límite diario por visitante.

## Requirements

### Requirement: Envío del formulario de contacto
El formulario SHALL pedir nombre (hasta 100 caracteres), correo válido y mensaje (de 10 a 2,000 caracteres). Al enviarlo, el servidor MUST mandar el mensaje por correo al buzón de contacto, con el correo del visitante como dirección de respuesta, y el formulario MUST confirmar el envío en el idioma de la página. El servidor MUST NOT guardar el mensaje ni el correo del visitante en la base de datos.

#### Scenario: Envío correcto
- **WHEN** un visitante escribe su nombre, un correo válido y un mensaje de 50 caracteres, y envía
- **THEN** el buzón de contacto recibe el mensaje con el correo del visitante como respuesta
- **AND** el formulario muestra que el mensaje se envió y se vacía

#### Scenario: Datos inválidos
- **WHEN** el visitante envía un correo mal escrito o un mensaje de 5 caracteres
- **THEN** el formulario marca el campo con el error y no se envía nada

#### Scenario: Fallo del correo
- **WHEN** el servidor no puede enviar el correo
- **THEN** el formulario indica que no se pudo enviar, conserva lo escrito y sugiere escribir directamente al correo de contacto

### Requirement: Protección contra abuso del formulario
Cada envío SHALL superar la verificación anti-robots. Un envío con el campo trampa relleno MUST responder como si se hubiera enviado sin mandar ningún correo. Cada visitante MUST poder enviar como máximo 3 mensajes al día; un envío fallido no cuenta.

#### Scenario: Cuarto mensaje del día
- **WHEN** un visitante que ya envió 3 mensajes hoy envía otro
- **THEN** el formulario indica que alcanzó el límite diario y muestra el correo de contacto

#### Scenario: Robot que rellena el campo trampa
- **WHEN** un envío llega con el campo trampa relleno
- **THEN** la respuesta es de éxito y no se envía ningún correo ni se consume el límite

#### Scenario: Sin verificación anti-robots
- **WHEN** un envío llega sin token de verificación válido
- **THEN** se rechaza y no se envía ningún correo
