# Spec Delta

## MODIFIED Requirements

### Requirement: Entrada del hero
Al cargar la landing con el movimiento permitido, los elementos del hero SHALL aparecer de forma escalonada en este orden: insignia, título, subtítulo, formulario de URL (o los botones, si no hay formulario) y reductores de fricción con el enlace secundario. La entrada MUST terminar en menos de 1,5 segundos y el campo de URL MUST poder recibir el foco y el texto durante la animación.

#### Scenario: Carga de la página
- **WHEN** un visitante abre `/` o `/en` sin preferencia de movimiento reducido
- **THEN** los elementos del hero aparecen uno tras otro con un desplazamiento vertical corto
- **AND** en menos de 1,5 segundos todos están visibles y en su posición final

#### Scenario: Escribir durante la entrada
- **WHEN** el visitante pulsa en el campo de URL mientras el hero aún se anima
- **THEN** el campo recibe el foco y acepta lo que escribe

### Requirement: Movimiento reducido
Si el sistema indica `prefers-reduced-motion: reduce`, la landing MUST mostrar todo el contenido en su estado final desde el principio, sin desplazamientos ni desvanecidos.

#### Scenario: Preferencia de movimiento reducido
- **WHEN** un visitante con movimiento reducido abre la landing y la recorre
- **THEN** todo el contenido está visible en su posición final en todo momento

### Requirement: Paseo del cangrejo en el hero
Con el movimiento permitido, el cangrejo decorativo del hero SHALL recorrer el hero en zigzag: de izquierda a derecha, al llegar al borde bajar una fila y seguir de derecha a izquierda, y al terminar la última fila volver a empezar arriba. Mientras avanza MUST balancearse inclinado hacia donde camina. MUST pasar por detrás del contenido sin impedir leer el texto ni usar el formulario, MUST pausarse cuando el hero no está en pantalla y MUST NOT causar desplazamiento horizontal. Con movimiento reducido o sin JavaScript MUST quedarse quieto.

#### Scenario: Paseo
- **WHEN** un visitante abre `/` sin preferencia de movimiento reducido
- **THEN** el cangrejo avanza hacia la derecha balanceándose y, al llegar al borde, baja y regresa hacia la izquierda

#### Scenario: Formulario durante el paseo
- **WHEN** el cangrejo pasa por detrás del campo de URL
- **THEN** el visitante puede pulsar en el campo y escribir

#### Scenario: Movimiento reducido
- **WHEN** un visitante con movimiento reducido abre `/`
- **THEN** el cangrejo no se mueve

## REMOVED Requirements

### Requirement: Contadores en las cifras
**Reason**: La landing ya no tiene sección de cifras (ver `landing-page`), así que no queda nada que contar.
**Migration**: Ninguna. Si vuelve una sección de cifras con datos reales, su animación se especificará con ella.

