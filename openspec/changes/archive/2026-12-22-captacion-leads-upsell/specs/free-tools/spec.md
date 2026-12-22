# Spec Delta

## MODIFIED Requirements

### Requirement: Sugerencias con IA gratuitas
Desde los resultados, el visitante SHALL poder generar sugerencias con IA (title, description y keywords) solo para la primera página de los resultados de su análisis. Las sugerencias MUST tener su propio cupo de 20 páginas por día UTC, independiente del de rastreo, y solo MUST descontarse cuando la generación termina bien.

#### Scenario: Generar sugerencias
- **WHEN** el visitante pide sugerencias para la primera página de sus resultados
- **THEN** ve el title, la description y las keywords sugeridos junto a los actuales
- **AND** su cupo de sugerencias baja en 1

#### Scenario: Otra página del análisis
- **WHEN** se piden sugerencias para una página del análisis que no es la primera
- **THEN** la petición se rechaza sin llamar a la IA y sin descontar cupo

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

### Requirement: Resultados sin guardar
Los resultados del modo gratuito MUST NOT guardarse en la base de datos de sitios, páginas o sugerencias, y MUST dejar de mostrarse al cerrar o recargar la página. El servidor SHALL conservar aparte un resumen del análisis, sin el contenido completo de las páginas, durante una hora como máximo aproximado, y solo MUST entregarlo al visitante que lo lanzó. La sección SHALL invitar a crear una cuenta para guardarlos.

#### Scenario: Recarga tras un análisis
- **WHEN** el visitante recarga la página después de un análisis
- **THEN** los resultados ya no se muestran y su cupo sigue descontado

#### Scenario: Invitación a registrarse
- **WHEN** el visitante ve sus resultados
- **THEN** ve una invitación a crear una cuenta para guardar el sitio, sin límite diario y con exportación

#### Scenario: Sin rastro en la cuenta
- **WHEN** el visitante crea una cuenta después de un análisis gratuito
- **THEN** su organización no contiene el sitio ni las sugerencias del análisis gratuito

#### Scenario: Petición atendida por otra instancia
- **WHEN** el visitante pide el reporte y lo atiende una instancia del servidor distinta de la que hizo el rastreo
- **THEN** el reporte se arma con los resultados guardados
