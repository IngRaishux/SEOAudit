# Design

## Context

- La landing (`components/landing/Landing.tsx`) es un Server Component. El hero (`Hero.tsx`) tiene dos columnas: textos + `CtaButtons` a la izquierda y, a la derecha, una maqueta de navegador con `SERPPreview` y el cangrejo de la marca.
- El analizador gratuito (`FreeAnalyzer.tsx`) es un componente cliente grande. Guarda su estado (fase, cupo, job, resultados) y carga Turnstile bajo demanda: `onSubmit` valida con `parseSiteInput`, y si no hay token guarda la URL en `pendingUrl`, llama a `load()` y arranca en `onToken`. Su campo tiene el id fijo `free-site-url`. `FreeAnalyzerBlock` lo envuelve en la sección `#free-tools` y en las páginas de contenido (`<Analizador />` en MDX), y decide si está activo con `freeToolsEnabled() && turnstileSiteKey()`.
- El `Header` es un componente cliente que se monta una sola vez en el root layout para toda la app. Sin sesión muestra el logo, el selector de idioma (solo en `/` y `/en`), "Iniciar sesión" y "Registrarse". No tiene menú ni versión plegable.
- `routeLanguageForPath(pathname)` ya distingue las páginas públicas (devuelve `es` o `en`) de las de la aplicación y de autenticación (devuelve `null`, porque `/login` y `/register` están en `PRIVATE_PATHS`).
- Para saber si hay artículos hay que llamar a `publishedContent()`, que solo funciona en el servidor. El `Footer` ya lo usa para mostrar u ocultar "Blog".
- `LandingMotion` anima con `gsap.from` todo lo que lleva `data-motion="hero"`. El CSS oculta esos elementos con `visibility: hidden` hasta que corre la animación, y vuelven a ser visibles a los 2,5 s aunque GSAP falle.
- `trackEvent('free_analysis_start', {})` se envía hoy sin parámetros. El tipo `AnalyticsEvents` documenta que no se envían datos personales ni la URL.
- Diseño visual: se siguen las pantallas 01 y 07 del dossier, pero con los tokens de `cupcake-blue` (daisyUI 4). No se usan la paleta crema/morado, los bordes de 2 px con sombra dura ni las fuentes del dossier.

## Goals / Non-Goals

**Goals:**
- Un solo analizador por página: el hero y la llamada final no duplican el estado ni el Turnstile de `FreeAnalyzer`, solo le pasan la URL.
- El hero sigue en el HTML del servidor y es ligero: el formulario es una isla cliente pequeña y Turnstile no se carga hasta que alguien envía.
- Un menú público que otros worktrees amplían cambiando solo datos, no el JSX del header.

**Non-Goals:**
- Que el formulario del hero funcione sin JavaScript. Sin JS el análisis no puede ejecutarse; basta con que la URL no se pierda (ver la decisión 3).
- Mover los resultados a una ruta propia (`/auditoria/resultado`). Los jobs viven en memoria y eso es tarea de `03-leads-upsell`.
- Cambiar el header de la aplicación con sesión, más allá de mostrar los enlaces públicos en las páginas públicas.
- La insignia "Hecho en México" del dossier: se descartó y el hero no la incluye.

## Decisions

### 1. El hero pasa la URL al analizador de `#free-tools`, no lo contiene

El hero renderiza `HeroAnalyzeForm`, un componente cliente con un campo, un botón y la misma validación (`parseSiteInput` y los mismos textos de error). Con una URL válida:
1. desplaza la página a `#free-tools`, respetando `prefers-reduced-motion`;
2. emite `window.dispatchEvent(new CustomEvent('seobab:analyze', { detail: { url, source } }))`.

`FreeAnalyzer` recibe una prop nueva, `acceptExternal` (solo `true` en la instancia de la sección `#free-tools` de la landing). Con ella activa, escucha `seobab:analyze`, pone la URL en su campo y llama al mismo camino que `onSubmit`: la lógica de `onSubmit` se extrae a `submitUrl(url, source)` para no duplicarla. Si la fase no es `idle` o `done`, ignora la URL; así nunca hay dos análisis a la vez.

*Alternativas descartadas*:
- Mover `FreeAnalyzer` al hero: los resultados (tabla, SERP, sugerencias) no caben en el hero, y un componente cliente pesado arriba del todo empeora el LCP y la hidratación.
- Un React Context compartido: el hero y la sección son islas separadas bajo Server Components. Un contexto obligaría a envolver toda la landing en un proveedor cliente. El evento del DOM no tiene ese acoplamiento y no saca nada del servidor.

### 2. Origen del análisis

`submitUrl` recibe `source: 'hero' | 'final' | 'section' | 'content'`. Su propio formulario usa `section` en la landing y `content` en las páginas de contenido: `FreeAnalyzerBlock` pasa `source` según dónde se renderiza. `AnalyticsEvents.free_analysis_start` pasa a `{ source: ... }`. El evento solo se envía si hay consentimiento, porque `trackEvent` ya no hace nada sin `measurementId` y respeta el consentimiento.

### 3. Envío antes de la hidratación

`HeroAnalyzeForm` es un `<form method="get" action="#free-tools">` con `name="analizar"` en el campo, así que antes de hidratar el navegador navega a `/?analizar=<url>#free-tools`. Al montar, el `FreeAnalyzer` con `acceptExternal` lee `analizar` de `location.search`. Si lo encuentra, lo trata como un evento con `source: 'hero'` y luego lo borra con `history.replaceState`, conservando el hash. Con JS el `onSubmit` hace `preventDefault` y no hay navegación.

El parámetro solo se lee y se borra: la canonical de la landing ya existe, así que `/?analizar=...` no crea duplicados indexables.

### 4. Hero en una columna y sin maqueta

El hero pasa a `hero-content` con una sola columna centrada (`max-w-3xl text-center`): insignia (`badge badge-primary`), `h1`, subtítulo, formulario, reductores de fricción y enlace secundario. Desaparece la maqueta con `SERPPreview`, que ya sale completa en "Ejemplos de uso". El cangrejo se queda como decoración (`aria-hidden`) y pasa a caminar por el hero (decisión 12).

Estilo con `cupcake-blue`:
- campo + botón: `join w-full max-w-xl` con `input input-bordered input-lg join-item` y `btn btn-primary btn-lg join-item landing-cta-primary`; en móvil se apilan (`join-vertical sm:join-horizontal`) con altura táctil ≥ 48 px;
- icono de globo a la izquierda del campo, decorativo;
- reductores de fricción: lista `ul` en línea con `RiCheckboxCircleLine` en `text-success` y texto en `text-base-content/70`;
- enlace secundario: `link link-hover` hacia `#how-it-works`;
- etiqueta del campo visible solo para lectores de pantalla (`sr-only`) y `placeholder` con el ejemplo `https://www.tunegocio.com.mx`.

`data-motion="hero"` se pone en la insignia, el `h1`, el subtítulo, el envoltorio del formulario y la fila de reductores + enlace. El campo es interactivo aunque esté animado: `gsap.from` solo cambia `opacity`/`transform`, y en cuanto empieza la timeline la visibilidad ya está en `visible`.

### 5. Llamada final

`FinalCta` usa el mismo `HeroAnalyzeForm` con `source="final"` y la variante para fondo primario: botón `btn-neutral landing-cta-neutral` y campo con fondo `base-100`. El `id` del campo se recibe por prop (`hero-site-url` y `final-site-url`), así no hay dos ids iguales.

### 6. Qué decide el servidor y qué el cliente

`Landing` ya sabe si hay sesión (`getServerSession`). Con sesión renderiza `CtaButtons` en su versión de usuario. Sin sesión y con `freeToolsEnabled() && turnstileSiteKey()`, renderiza `HeroAnalyzeForm`. En cualquier otro caso, "Empezar gratis" → `/register`. `CtaButtons` pierde la rama de invitado con "Iniciar sesión" y se queda con la de usuario y la de "Empezar gratis".

### 7. Lista central de enlaces del menú

`lib/navigation/publicNav.ts` exporta `publicNavItems(lang, { hasPosts }): NavItem[]`, con `NavItem = { key, href, label }`. Hoy devuelve:
- `tools` → `${landingPath(lang)}#free-tools`;
- `blog` → `blogIndexPath(lang)`, solo si `hasPosts`.

Es una función pura con tests. `08-agencias` y `11-herramientas` añadirán sus entradas aquí (y `11` cambiará el `href` de `tools` a `/herramientas`), sin tocar el header.

### 8. El root layout calcula el menú y se lo pasa al `Header`

El root layout (Server Component) calcula, para los dos idiomas, `navItems = { es, en }` con `hasPosts` sacado de `publishedContent({ kind: 'post', lang })`, y `analyzerEnabled`. Se los pasa como props al `Header`. El `Header` elige el idioma con `routeLanguageForPath(usePathname())`: si devuelve `null`, es una página de la aplicación o de autenticación y se pinta exactamente como hoy.

*Alternativa descartada*: un endpoint o leer el contenido en el cliente. El contenido MDX entero acabaría en el bundle, o habría una petición extra en cada página. La lista es diminuta y el layout ya es dinámico (lee cookies y cabeceras).

### 9. Menú en escritorio y en móvil con daisyUI 4

- **Escritorio (`sm` y más)**: `navbar` con el logo en `navbar-start`; los enlaces en `navbar-center`, con `menu menu-horizontal` en `lg` y `btn btn-ghost btn-sm` entre `sm` y `lg`; en `navbar-end`, el selector de idioma (si aplica), "Iniciar sesión" como `link link-hover text-sm` y "Analizar gratis" como `btn btn-primary btn-sm`.
- **Móvil (menos de `sm`)**: logo + botón de menú (`btn btn-ghost btn-square`, `RiMenuLine`). El panel es un `dropdown dropdown-end` controlado por estado, no el truco de `:focus` de daisyUI, para poder usar `aria-expanded`, `aria-controls` y cerrar con Escape o al elegir un enlace. Dentro: `menu` vertical con los enlaces, "Iniciar sesión" y el selector de idioma.
- **"Analizar gratis" del menú**: en la landing es un `<a href="#hero-analyzer">` que, con JS, desplaza y hace `focus()` en `hero-site-url`. En otras páginas públicas apunta a `${landingPath(lang)}#hero-analyzer`, y el `HeroAnalyzeForm` hace el foco al montar si el hash es `#hero-analyzer`. Si `analyzerEnabled` es falso, se pinta "Empezar gratis" → `/register`.

### 10. Barra inferior fija en móvil

`MobileActionBar` (cliente, solo en `Landing`, sin sesión y con el analizador activo) usa `btm-nav btm-nav-sm sm:hidden` con un único botón "Analizar gratis" (`bg-primary text-primary-content`) que hace lo mismo que el botón del menú. Para no tapar el pie, `Landing` añade `pb-16 sm:pb-0` al `main` cuando la barra está presente. Los elementos de la barra salen de un array, así `04-legal-confianza` añadirá WhatsApp como una entrada más.

### 11. Sin sección de cifras

`Landing` deja de renderizar `Stats`: el hero pasa directamente a "Cómo funciona". Se borran `Stats.tsx`, los textos `home.stats` de los dos idiomas, el contador de `LandingMotion` (`data-motion-count`) y `lib/landing/motion.ts` con su test, que solo servían a esa sección. Las cifras de uso del dossier (sitios auditados, valoración) no se inventan: si algún día hay datos reales, serán una sección nueva.

### 12. El cangrejo camina por el hero

`HeroCrab` (cliente) recorre el hero en zigzag con una timeline de GSAP: de izquierda a derecha, al llegar al borde baja una fila y vuelve de derecha a izquierda; tras la última fila se desvanece y reaparece arriba. El elemento exterior lleva la posición y la inclinación de la fila (±12°, hacia donde avanza), y el interior un balanceo de ±8° con un pequeño rebote, para que parezca que camina. Las filas se reparten en el alto del hero (entre 2 y 6, separadas al menos 1,4 veces el cangrejo) y el recorrido se recalcula si el hero cambia de tamaño.

- Va por detrás del contenido (`hero-content` con `relative z-10`) y con `pointer-events: none`: no tapa el texto ni impide escribir en el campo.
- Velocidad constante y lenta (110 px/s), y se pausa con `ScrollTrigger` cuando el hero sale de la pantalla.
- Con movimiento reducido o sin JavaScript se queda quieto junto al titular, solo desde `xl`, como antes.

### 13. Textos

En `lib/i18n/ui.ts`, en los dos idiomas:
- `home.hero`: nuevos `title`, `subtitle`, `inputLabel`, `inputPlaceholder`, `submit`, `benefits[3]`, `secondaryLink`. Se conservan `ctaPrimaryGuest`, `ctaPrimaryUser` y `ctaSecondaryUser`, y se elimina `ctaSecondaryGuest` del hero (el footer lo usa: pasa a `auth.login`).
- `home.finalCta`: `subtitle` pasa a hablar del análisis, no de crear cuenta.
- `home.stats`: se elimina.
- `publicNav`: `tools`, `blog`, `login`, `analyze`, `startFree`, `openMenu`, `closeMenu`, `menuLabel`.

Los tests de `lib/i18n/home.test.ts` ya comparan las claves de los dos idiomas.

## Risks / Trade-offs

- [El evento se emite antes de que `FreeAnalyzer` hidrate y se pierde] → `HeroAnalyzeForm` comprueba un flag global (`window.__seobabAnalyzerReady`) que pone el analizador al montar. Si no está listo, usa el camino de la decisión 3 (navegar con `?analizar=`) en lugar del evento.
- [El scroll automático hasta `#free-tools` desorienta, sobre todo en móvil] → Desplazamiento suave (instantáneo con movimiento reducido) y foco en el encabezado de la sección con `tabIndex={-1}`, para que los lectores de pantalla anuncien dónde se está.
- [Quitar "Registrarse" del header reduce los registros directos] → El registro sigue en el pie y en los mensajes del análisis. El evento `sign_up` y el nuevo `source` permiten comparar el embudo antes y después.
- [El layout dinámico ya impide la caché estática y este cambio añade `publishedContent` en cada petición] → Es una lectura en memoria de la colección generada en el build, sin E/S. `14-ajustes-tecnicos` se ocupa de la caché.
- [El `Header` se vuelve más complejo y lo usa toda la app] → La rama pública va en su propio componente, `PublicNav`, y la rama de la aplicación no cambia.
- [Archivar este cambio]: `landing-page` y `landing-motion` son deltas `MODIFIED` sobre requisitos que solo existen en `landing-page-redesign` y `landing-gsap-animations`, que siguen sin archivar. `free-tools` añade requisitos a una capacidad sin spec principal → Hay que archivar `landing-page-redesign`, `landing-gsap-animations` y `free-tools` antes que este cambio.

## Migration Plan

Despliegue normal en Vercel, sin datos ni variables nuevas. Para revertir basta con el commit: la API del analizador y el cupo no cambian.
