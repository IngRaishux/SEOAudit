# Spec Delta

## ADDED Requirements

### Requirement: Inicio del análisis desde otro formulario de la página
El analizador gratuito de la landing SHALL aceptar una URL enviada desde otro formulario de la misma página (el hero o la llamada final) y tratarla como si el visitante la hubiera escrito y enviado en su propio campo, con la misma verificación anti-bots, cupo y errores. Los analizadores incrustados en páginas de contenido MUST NOT reaccionar a formularios de otras páginas.

#### Scenario: URL recibida del hero
- **WHEN** el hero envía `https://ejemplo.com` al analizador de la landing
- **THEN** el campo del analizador muestra `https://ejemplo.com` y el análisis sigue el flujo habitual

#### Scenario: Página de contenido
- **WHEN** un visitante abre `/auditoria-seo-gratis`
- **THEN** su analizador incrustado solo se inicia desde su propio campo

### Requirement: Origen del análisis en la analítica
El evento de inicio del análisis gratuito SHALL indicar desde dónde se lanzó: `hero`, `final` (llamada final), `section` (la sección `#free-tools`) o `content` (analizador incrustado en una página de contenido). El evento MUST NOT incluir la URL analizada ni otros datos del visitante, y solo MUST enviarse si el visitante aceptó la analítica.

#### Scenario: Análisis lanzado desde el hero
- **WHEN** un visitante que aceptó la analítica lanza un análisis desde el hero
- **THEN** se registra el evento de inicio con origen `hero` y sin la URL

#### Scenario: Sin consentimiento
- **WHEN** un visitante que no aceptó la analítica lanza un análisis
- **THEN** no se envía ningún evento
