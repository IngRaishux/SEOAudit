# Proposal

## Why

El valor inmediato de SEObab, analizar una URL gratis y sin cuenta, está a media página (`#free-tools`). El hero manda al registro y gasta su segundo botón en "Iniciar sesión". Además, el header público solo tiene el logo, el selector de idioma y los accesos de cuenta: no hay forma de llegar a las secciones ni al contenido desde arriba, y en móvil no hay ningún menú. Este cambio convierte el hero en la puerta de entrada al análisis gratuito y da al sitio público un menú que las siguientes piezas del rediseño (agencias, herramientas, blog) puedan ampliar sin tocar el header.

## What Changes

- **Hero con campo de URL**: el hero de `/` y `/en` pasa a ser una columna centrada con insignia, titular, subtítulo, un campo de URL unido al botón "Analizar gratis" y tres reductores de fricción ("Sin registro · Sin tarjeta · Resultados en minutos"). Al enviarlo, la página baja a `#free-tools` y el analizador gratuito empieza a analizar esa URL, con el mismo cupo, Turnstile y resultados de hoy.
- **Titular más concreto**: "Haz que Google y la IA entiendan tu sitio" pasa a "Haz que Google y ChatGPT entiendan tu sitio", y el subtítulo habla del resultado ("en minutos", "correcciones listas para copiar"). Lo mismo en inglés.
- **Sin "Iniciar sesión" en el hero ni en la llamada final**: el acceso queda solo en el header. El enlace secundario del hero lleva a "Cómo funciona".
- **Llamada final con el mismo formulario**: la tarjeta final repite el campo de URL y su botón.
- **Con sesión, sin cambios de destino**: un usuario autenticado sigue viendo "Ir al rastreador" y "Ver panel" en el hero y en la llamada final, en lugar del formulario.
- **Herramientas gratuitas apagadas**: si `FREE_TOOLS_ENABLED` no está activo o falta la clave de Turnstile, el hero y la llamada final vuelven a "Empezar gratis" (a `/register`), sin formulario roto.
- **Menú público nuevo** en las páginas públicas (landing, páginas de contenido y blog):
  - escritorio: enlaces "Herramientas" (a `#free-tools` de la landing del idioma) y "Blog" (solo si hay artículos publicados en ese idioma), "Iniciar sesión" como enlace discreto y el botón "Analizar gratis";
  - móvil: logo y un botón de menú que despliega los mismos enlaces más el acceso;
  - los enlaces salen de una lista central: "Para agencias", "Precios" o las rutas `/herramientas/*` se añaden ahí cuando existan, sin tocar el header.
- **Barra inferior fija en móvil** (solo en la landing, por debajo de `sm`) con "Analizar gratis", que lleva al campo de URL del hero. Queda preparada para que el cambio de confianza añada WhatsApp.
- **Sin sección de cifras**: se elimina la franja `Stats` ("7 herramientas · 2 idiomas · 4 pasos · JSON-LD") bajo el hero, junto con su animación de contador. El dossier la sustituye por cifras de uso reales que hoy no existen, y las cifras de producto restaban protagonismo al formulario.
- **Medición del origen**: el evento `free_analysis_start` lleva `source` (`hero`, `final`, `section`, `content`), sin la URL analizada.

**Fuera de alcance**:
- precios, "Ver planes", "Ver un reporte de ejemplo", prueba social (cifras de uso, testimonios), video demo y la puntuación de salud del sitio: no existen o quedaron fuera del rediseño;
- cambiar el tema: todo usa `cupcake-blue` y sus tokens, sin los colores, bordes de 2 px ni fuentes del dossier visual;
- el header de la aplicación con sesión (organizaciones, ajustes, cerrar sesión);
- los `h2` de `SERPPreview` (los resuelve `14-ajustes-tecnicos`); el hero deja de mostrar esa maqueta.

## Capabilities

### New Capabilities
- `public-navigation`: menú del sitio público (escritorio y móvil), la lista central de enlaces y la barra inferior fija de la landing en móvil.
- `landing-hero-analyzer`: formulario de URL del hero y de la llamada final, y su entrega al analizador gratuito.

### Modified Capabilities
- `landing-page`: cambia "Llamadas a la acción según la sesión" (el visitante sin sesión ve el formulario, no "Empezar gratis" + "Iniciar sesión"). Esta capacidad vive aún en el cambio sin archivar `landing-page-redesign`.
- `landing-page`: también cambia "Estructura de secciones de la landing" (sin cifras destacadas).
- `landing-motion`: "Entrada del hero" anima el formulario en lugar de los botones y la maqueta del navegador; se elimina "Contadores en las cifras" y "Movimiento reducido" deja de hablar de contadores. Vive en `landing-gsap-animations`, sin archivar.
- `free-tools`: el análisis puede arrancar desde un formulario externo (hero, llamada final), y el evento de inicio lleva su origen. Vive en `free-tools`, sin archivar.

## Impact

- **Código**: `components/landing/Hero.tsx`, `FinalCta.tsx`, `CtaButtons.tsx`, `FreeAnalyzer.tsx`, `FreeAnalyzerBlock.tsx`, `Landing.tsx`, `LandingMotion.tsx`; se borran `Stats.tsx` y `lib/landing/motion.ts`; `components/Header.tsx`; nuevos componentes de formulario del hero, menú público y barra móvil; `lib/i18n/ui.ts` (textos en español e inglés); `lib/analytics/gtag.ts` (parámetro `source`).
- **Layout**: el root layout calcula los enlaces del menú en el servidor (hay que saber si hay artículos publicados) y se los pasa al `Header`, que es un componente cliente.
- **Sin APIs nuevas ni dependencias nuevas**: reutiliza `/api/free/*`, Turnstile y daisyUI 4.
- **Coordinación con otros worktrees**: `08-agencias` y `11-herramientas` añaden su enlace a la lista del menú; `04-legal-confianza` añade WhatsApp a la barra móvil.
