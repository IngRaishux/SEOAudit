## ADDED Requirements

### Requirement: Mensaje de contacto enviado
Cuando el servidor confirma el envío de un mensaje del formulario de contacto, el sistema SHALL enviar un evento de contacto enviado. El evento MUST NOT incluir el nombre, el correo ni el mensaje.

#### Scenario: Mensaje enviado
- **WHEN** un visitante con consentimiento de analítica envía el formulario y el servidor confirma el envío
- **THEN** se envía el evento de contacto enviado sin parámetros con datos del visitante

#### Scenario: Envío rechazado
- **WHEN** el servidor rechaza el envío por límite o por fallo del correo
- **THEN** no se envía el evento

## MODIFIED Requirements

### Requirement: Acciones medidas en la política de privacidad
La política de privacidad (ES y EN) SHALL enumerar las acciones medidas: iniciar, completar o no completar un análisis gratuito, alcanzar el límite diario, generar una sugerencia con IA, pedir el reporte por correo, pulsar una invitación a mejorar, registrarse desde la página de agencias, usar la calculadora de ahorro, enviar el formulario de contacto, y empezar y terminar el registro. MUST aclarar que no se envían nombre, correo, sitio analizado, mensaje ni cifras de la calculadora.

#### Scenario: Lectura de la política
- **WHEN** un visitante abre la política de privacidad en español o en inglés
- **THEN** el apartado de medición lista todas las acciones que se envían a la analítica y aclara que no incluyen el sitio analizado, sus datos personales ni las cifras de la calculadora
