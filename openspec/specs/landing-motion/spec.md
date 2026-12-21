# landing-motion Specification

## Purpose
Define las animaciones de entrada y de scroll de la landing pública (`/` y `/en`), que dan un aspecto más cuidado sin ocultar contenido ni molestar a quien prefiere menos movimiento.

## Requirements

### Requirement: Entrada del hero
Al cargar la landing con el movimiento permitido, los elementos del hero SHALL aparecer de forma escalonada en este orden: insignia, título, subtítulo, formulario de URL (o los botones, si no hay formulario) y reductores de fricción con el enlace secundario. La entrada MUST terminar en menos de 1,5 segundos y el campo de URL MUST poder recibir el foco y el texto durante la animación.

#### Scenario: Carga de la página
- **WHEN** un visitante abre `/` o `/en` sin preferencia de movimiento reducido
- **THEN** los elementos del hero aparecen uno tras otro con un desplazamiento vertical corto
- **AND** en menos de 1,5 segundos todos están visibles y en su posición final

#### Scenario: Escribir durante la entrada
- **WHEN** el visitante pulsa en el campo de URL mientras el hero aún se anima
- **THEN** el campo recibe el foco y acepta lo que escribe

### Requirement: Aparición al hacer scroll
Con el movimiento permitido, los encabezados de sección, los pasos de "cómo funciona", las tarjetas de herramientas, el bloque de ejemplos de uso, las preguntas frecuentes y la llamada final SHALL aparecer al entrar en la ventana. Los elementos de una misma lista MUST aparecer escalonados y cada animación MUST ejecutarse una sola vez.

#### Scenario: El visitante baja hasta las herramientas
- **WHEN** la sección de herramientas entra en la ventana
- **THEN** las tarjetas aparecen escalonadas

#### Scenario: El visitante vuelve a subir
- **WHEN** el visitante sube y vuelve a bajar a una sección ya animada
- **THEN** la sección sigue visible y no se repite su animación

#### Scenario: Salto a un ancla
- **WHEN** el visitante entra a una sección con un enlace `#tools`, `#how-it-works` o `#faq`
- **THEN** esa sección termina visible aunque se hayan saltado las anteriores

### Requirement: Movimiento reducido
Si el sistema indica `prefers-reduced-motion: reduce`, la landing MUST mostrar todo el contenido en su estado final desde el principio, sin desplazamientos ni desvanecidos.

#### Scenario: Preferencia de movimiento reducido
- **WHEN** un visitante con movimiento reducido abre la landing y la recorre
- **THEN** todo el contenido está visible en su posición final en todo momento

### Requirement: Contenido disponible sin animaciones
Las animaciones SHALL ser una mejora: todo el texto MUST seguir en el HTML del servidor y visible sin JavaScript. Si la biblioteca de animación no llega a ejecutarse, el contenido MUST quedar visible en menos de 3 segundos.

#### Scenario: Sin JavaScript
- **WHEN** se abre la landing con JavaScript desactivado
- **THEN** todas las secciones se ven completas y en su posición final

#### Scenario: Fallo al cargar las animaciones
- **WHEN** el script de animaciones no se ejecuta
- **THEN** el hero se ve completo en menos de 3 segundos

### Requirement: Animaciones sin efectos secundarios
Las animaciones MUST NOT causar desplazamiento horizontal desde 360 px de ancho, MUST NOT cambiar el comportamiento de los controles (pestañas, preguntas plegables, enlaces y botones) y MUST NOT persistir al salir de la landing.

#### Scenario: Pantalla de móvil
- **WHEN** la landing se anima en un viewport de 360 px
- **THEN** no aparece barra de desplazamiento horizontal en ningún momento

#### Scenario: Navegación a otra página
- **WHEN** el visitante pasa de la landing a `/login` o de `/` a `/en`
- **THEN** no quedan animaciones ni observadores de scroll activos de la página anterior, y la nueva landing se anima desde el principio

#### Scenario: Hover de las tarjetas
- **WHEN** una tarjeta de herramienta ya apareció y el visitante pasa el cursor
- **THEN** la tarjeta se eleva igual que antes del cambio

### Requirement: Paseo del cangrejo en el hero
Con el movimiento permitido, el cangrejo decorativo del hero SHALL recorrer el hero en zigzag, fila por fila, balanceándose hacia donde camina. MUST pasar por detrás del contenido sin estorbar, MUST pausarse fuera de pantalla y MUST NOT causar desplazamiento horizontal. Con movimiento reducido o sin JavaScript MUST quedarse quieto.

#### Scenario: Paseo
- **WHEN** un visitante abre `/` sin preferencia de movimiento reducido
- **THEN** el cangrejo avanza hacia la derecha balanceándose y, al llegar al borde, baja una fila y regresa hacia la izquierda
- **AND** al terminar la última fila vuelve a empezar arriba

#### Scenario: Hero fuera de pantalla
- **WHEN** el visitante hace scroll hasta que el hero deja de verse
- **THEN** el cangrejo se detiene y retoma el paseo cuando el hero vuelve a verse

#### Scenario: Formulario durante el paseo
- **WHEN** el cangrejo pasa por detrás del campo de URL
- **THEN** el visitante puede pulsar en el campo y escribir
- **AND** el texto del hero sigue legible y la página no se desplaza en horizontal

#### Scenario: Movimiento reducido
- **WHEN** un visitante con movimiento reducido abre `/`
- **THEN** el cangrejo no se mueve
