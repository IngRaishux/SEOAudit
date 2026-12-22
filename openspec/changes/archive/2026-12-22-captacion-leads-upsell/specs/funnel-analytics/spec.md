# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Acciones medidas en la política de privacidad
La política de privacidad, en español y en inglés, SHALL enumerar las acciones que se envían a la analítica: iniciar, completar o no completar un análisis gratuito, alcanzar el límite diario, generar una sugerencia con IA, pedir el reporte por correo, pulsar una invitación a mejorar, y empezar y terminar el registro. También MUST repetir que no se envía el nombre, el correo ni el sitio analizado.

#### Scenario: Lectura de la política
- **WHEN** un visitante abre la política de privacidad en español o en inglés
- **THEN** el apartado de medición lista todas las acciones que se envían a la analítica y aclara que no incluyen el sitio analizado ni sus datos personales
