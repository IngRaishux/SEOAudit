## MODIFIED Requirements

### Requirement: Selector de idioma en la landing
En `/` y `/en`, en la página de agencias (`/agencias` y `/en/agencies`), en el índice de herramientas (`/herramientas` y `/en/tools`) y en cada página de herramienta traducida, la cabecera SHALL mostrar un selector ES/EN formado por enlaces normales a las dos versiones de la misma página, que indica el idioma actual. En las demás rutas el selector no se muestra.

#### Scenario: Cambiar a inglés
- **WHEN** el visitante en `/` pulsa "EN"
- **THEN** navega a `/en` y ve la landing en inglés

#### Scenario: Cambiar de idioma en la página de agencias
- **WHEN** el visitante en `/agencias` pulsa "EN"
- **THEN** navega a `/en/agencies` y ve la página de agencias en inglés

#### Scenario: Cambiar de idioma en una herramienta
- **WHEN** el visitante en `/herramientas/generador-robots-txt` pulsa "EN"
- **THEN** navega a `/en/tools/robots-txt-generator`

#### Scenario: Herramienta sin traducción
- **WHEN** una herramienta solo está publicada en español
- **THEN** su página no muestra el selector ES/EN

#### Scenario: Idioma actual marcado
- **WHEN** el visitante está en `/en`
- **THEN** la opción "EN" aparece como activa

#### Scenario: Selector fuera de la landing
- **WHEN** un usuario abre `/dashboard`
- **THEN** la cabecera no muestra el selector ES/EN
