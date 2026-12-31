# agency-landing Specification

## Purpose
Página pública para agencias (`/agencias` y `/en/agencies`): qué ofrece SEObab a quien gestiona los sitios de varios clientes, solo con funciones que existen, con la calculadora de ahorro, el plan Agencia, las acciones según la sesión y su SEO técnico.

## Requirements

### Requirement: Página pública para agencias
El sitio SHALL ofrecer una página para agencias en `/agencias` (español) y en `/en/agencies` (inglés), pública y sin requerir sesión. Su contenido MUST estar en el HTML del servidor en el idioma de la ruta, y la página MUST usar el header público, el pie de página y el tema de la landing.

#### Scenario: Visitante sin sesión abre la página
- **WHEN** un visitante sin sesión abre `/agencias`
- **THEN** ve la página en español con el menú público

#### Scenario: Versión en inglés
- **WHEN** un visitante abre `/en/agencies`
- **THEN** todos los textos de la página, del menú y del pie están en inglés y el documento declara `lang="en"`

#### Scenario: Sin JavaScript
- **WHEN** se solicita `/agencias` sin ejecutar JavaScript
- **THEN** el HTML contiene los textos de todas las secciones

### Requirement: Secciones de la página para agencias
La página SHALL mostrar, en este orden: un hero con el título "Audita los sitios de todos tus clientes desde un solo panel"; los problemas de hoy (hojas de cálculo, herramientas en inglés y reportes manuales); las funciones clave; el argumento de vender GEO como servicio nuevo; la calculadora de ahorro; la tarjeta del plan Agencia; preguntas frecuentes; y una llamada final.

#### Scenario: Recorrido de la página
- **WHEN** un visitante recorre `/agencias` de arriba abajo
- **THEN** encuentra las secciones en el orden indicado, cada una con un encabezado

#### Scenario: Preguntas frecuentes
- **WHEN** el visitante pulsa una pregunta frecuente
- **THEN** la respuesta se despliega sin salir de la página

### Requirement: Solo funciones que existen
La página SHALL presentar como funciones solo las que ya existen: una organización por cliente, roles por equipo con los nombres que usa la aplicación, generación masiva de sugerencias, exportar las páginas a PDF o Excel, y GEO (datos estructurados y `llms.txt`). La página MUST NOT mencionar reportes con marca propia, programa de partners o afiliados, testimonios, prueba gratuita, demo ni plan a medida.

#### Scenario: Roles mostrados
- **WHEN** el visitante lee la función de roles
- **THEN** ve los mismos nombres de rol que la aplicación muestra al invitar a un miembro

#### Scenario: Promesas no disponibles
- **WHEN** se busca en el HTML de `/agencias` y de `/en/agencies`
- **THEN** no aparecen "marca propia", "white-label", "partners", "afiliados", "14 días", "demo" ni sus equivalentes en inglés

### Requirement: Acciones según la sesión
Sin sesión, las acciones del hero, de la tarjeta del plan y de la llamada final SHALL decir "Crear cuenta gratis" ("Create a free account") y llevar a `/register`. Con sesión, MUST decir "Ir al panel" ("Go to dashboard") y llevar a `/dashboard`. La página MUST NOT mostrar otras acciones de conversión.

#### Scenario: Visitante sin sesión
- **WHEN** un visitante sin sesión pulsa la acción del hero
- **THEN** llega a `/register`

#### Scenario: Usuario con sesión
- **WHEN** un usuario autenticado abre `/agencias`
- **THEN** las acciones dicen "Ir al panel" y llevan a `/dashboard`

### Requirement: Calculadora de ahorro
La calculadora SHALL pedir el número de clientes, las horas de una auditoría manual, las horas de esa auditoría con SEObab y la tarifa por hora, y SHALL mostrar las horas y el dinero que se ahorran al mes con una auditoría por cliente al mes: clientes × (horas manuales − horas con SEObab) × tarifa. La moneda MUST ser pesos mexicanos en español y dólares en inglés. El resultado MUST aclarar que es una estimación con los datos del visitante, y los datos MUST NOT salir del navegador.

#### Scenario: Cálculo con los datos del visitante
- **WHEN** el visitante escribe 12 clientes, 5 horas manuales, 1 hora con SEObab y una tarifa de 400
- **THEN** la calculadora muestra 48 horas y $19,200 MXN de ahorro al mes

#### Scenario: Sin ahorro
- **WHEN** las horas con SEObab son iguales o mayores que las manuales
- **THEN** el ahorro mostrado es 0 y no aparece un número negativo

#### Scenario: Valor fuera de rango
- **WHEN** el visitante borra un campo o escribe un número negativo
- **THEN** la calculadora no muestra un resultado inválido y el campo indica el rango permitido

#### Scenario: Sin JavaScript
- **WHEN** la página se carga sin JavaScript
- **THEN** la calculadora muestra el resultado de sus valores iniciales

### Requirement: Plan Agencia en la página
La tarjeta del plan Agencia SHALL mostrar las mismas funciones y el mismo precio de plantilla que la tarjeta Agencia de la landing ("[precio a confirmar]" mientras no existan cobros), junto con el aviso de lanzamiento de que la cuenta gratis incluye por ahora todas las funciones.

#### Scenario: Precio de plantilla
- **WHEN** un visitante ve la tarjeta del plan en `/agencias`
- **THEN** su precio dice "[precio a confirmar]" y debajo aparece el aviso de lanzamiento

### Requirement: SEO técnico de la página para agencias
Cada versión SHALL tener título y descripción propios, canonical a sí misma y hreflang `es`, `en` y `x-default` (hacia la versión en español). Las dos versiones MUST aparecer en `sitemap.xml` con sus alternativas, en `llms.txt` y con un JSON-LD de página con su ruta de navegación. Una página de contenido MUST NOT poder publicarse con el slug `agencias` ni `agencies`.

#### Scenario: Alternativas de idioma
- **WHEN** se solicita `/agencias`
- **THEN** el HTML declara la canonical `/agencias` y las alternativas `/agencias` (es y x-default) y `/en/agencies` (en)

#### Scenario: Sitemap
- **WHEN** se solicita `/sitemap.xml`
- **THEN** contiene `/agencias` y `/en/agencies`, cada una con las dos alternativas

#### Scenario: Slug reservado
- **WHEN** se añade una página de contenido con el slug `agencias`
- **THEN** la validación del contenido falla indicando que el slug está reservado
