# Spec Delta

## MODIFIED Requirements

### Requirement: Sugerencias con IA gratuitas
Desde los resultados, el visitante SHALL poder generar sugerencias con IA (title, description y keywords) para una página rastreada en su análisis. Las sugerencias MUST tener su propio cupo de 20 páginas por día UTC, independiente del de rastreo, y solo MUST descontarse cuando la generación termina bien.

#### Scenario: Generar sugerencias
- **WHEN** el visitante pide sugerencias para una página de sus resultados
- **THEN** ve el title, la description y las keywords sugeridos junto a los actuales
- **AND** su cupo de sugerencias baja en 1

#### Scenario: Página ajena al análisis
- **WHEN** se piden sugerencias para una URL que no forma parte del análisis de ese visitante
- **THEN** la petición se rechaza sin llamar a la IA

#### Scenario: Fallo de la IA
- **WHEN** el servicio de IA falla al generar
- **THEN** se muestra un error y el cupo de sugerencias no cambia

#### Scenario: Cupo de sugerencias agotado
- **WHEN** al visitante no le quedan sugerencias
- **THEN** el botón de generar indica que el cupo está agotado, pero sigue activo
- **AND** al pulsarlo se muestra un mensaje que indica cuándo se renueva el cupo e invita a crear una cuenta, sin pedir la sugerencia al servidor
