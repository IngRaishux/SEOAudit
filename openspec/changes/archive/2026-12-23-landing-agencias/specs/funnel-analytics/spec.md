## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Acciones medidas en la política de privacidad
La política de privacidad, en español y en inglés, SHALL enumerar las acciones que se envían a la analítica: iniciar, completar o no completar un análisis gratuito, alcanzar el límite diario, generar una sugerencia con IA, pedir el reporte por correo, pulsar una invitación a mejorar, pulsar registrarse en la página de agencias, usar la calculadora de ahorro, y empezar y terminar el registro. También MUST repetir que no se envía el nombre, el correo, el sitio analizado ni las cifras de la calculadora.

#### Scenario: Lectura de la política
- **WHEN** un visitante abre la política de privacidad en español o en inglés
- **THEN** el apartado de medición lista todas las acciones que se envían a la analítica y aclara que no incluyen el sitio analizado, sus datos personales ni las cifras de la calculadora
