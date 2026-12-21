# Tasks

## 1. Textos e i18n

- [x] 1.1 En `lib/i18n/ui.ts`, en español e inglés, actualizar `home.hero`: `title` ("Haz que Google y ChatGPT entiendan tu sitio" / "Make Google and ChatGPT understand your site"), `subtitle`, y los nuevos `inputLabel`, `inputPlaceholder`, `submit`, `benefits` (3) y `secondaryLink`. Quitar `ctaSecondaryGuest` del hero y hacer que el `Footer` use `auth.login`. Verificar con `npm test` que `lib/i18n/home.test.ts` pasa con las mismas claves en los dos idiomas.
- [x] 1.2 Actualizar `home.finalCta.subtitle` para que hable del análisis y añadir el bloque `publicNav` (`tools`, `blog`, `login`, `analyze`, `startFree`, `openMenu`, `closeMenu`, `menuLabel`) en los dos idiomas. Ampliar el test de claves para cubrir `publicNav` y verificar que pasa.

## 2. Lógica compartida en `lib/`

- [x] 2.1 Crear `lib/navigation/publicNav.ts` con `publicNavItems(lang, { hasPosts })` (decisión 7) y `lib/navigation/publicNav.test.ts`: "Herramientas" apunta a `/#free-tools` y `/en#free-tools`; "Blog" solo aparece con `hasPosts` y apunta a `/blog` o `/en/blog`. Verificar con `npm test`.
- [x] 2.2 Crear `lib/landing/analyzeHandoff.ts` con el nombre del evento (`seobab:analyze`), el tipo `AnalyzeSource` (`hero | final | section | content`), `readAnalyzeParam(search)` y `stripAnalyzeParam(href)`, que quita `analizar` y conserva el resto de la query y el hash. Cubrirlo en `analyzeHandoff.test.ts` (sin parámetro, con parámetro, con otros parámetros y hash) y verificar con `npm test`.
- [x] 2.3 Cambiar `AnalyticsEvents.free_analysis_start` en `lib/analytics/gtag.ts` a `{ source: AnalyzeSource }` y corregir la llamada de `FreeAnalyzer`. Verificar que `npx tsc --noEmit` no da errores.

## 3. Analizador gratuito que acepta URLs externas

- [x] 3.1 En `FreeAnalyzer.tsx`, extraer la lógica de `onSubmit` a `submitUrl(url, source)` sin cambiar su comportamiento. Verificar a mano en `/#free-tools` que URL inválida, cupo agotado y análisis correcto siguen funcionando igual.
- [x] 3.2 Añadir la prop `acceptExternal` y la prop `source`. Con `acceptExternal`: al montar, poner el flag de "listo", escuchar `seobab:analyze` (rellenar el campo y llamar a `submitUrl` solo si la fase es `idle` o `done`) y procesar `?analizar=` con `readAnalyzeParam` y `stripAnalyzeParam`. Verificar que `/?analizar=https://example.com#free-tools` arranca el análisis y deja la dirección en `/#free-tools`.
- [x] 3.3 En `FreeAnalyzerBlock`, pasar `acceptExternal` y `source="section"` solo desde la sección `#free-tools` de la landing, y `source="content"` desde `<Analizador />` en MDX. Verificar que en `/auditoria-seo-gratis` añadir `?analizar=` no inicia nada.

## 4. Formulario del hero y llamada final

- [x] 4.1 Crear `components/landing/HeroAnalyzeForm.tsx` (decisiones 1, 3 y 4): `form method="get" action="#free-tools"` con `join` campo + botón, validación con `parseSiteInput` y error asociado con `aria-describedby`; con JS, desplaza a `#free-tools`, lleva el foco al encabezado de la sección y emite el evento, o navega con `?analizar=` si el analizador aún no está listo. Recibe `id`, `source` y la variante `onPrimary`. Al montar, si el hash es `#hero-analyzer`, enfoca el campo. Verificar a mano: URL inválida muestra el error sin cargar Turnstile, y una URL válida lanza el análisis en `#free-tools`.
- [x] 4.2 Rehacer `Hero.tsx` en una columna centrada (decisión 4) con `id="hero-analyzer"`, la insignia, el `h1`, el subtítulo, `HeroAnalyzeForm` (o los CTA según la decisión 6), los reductores de fricción y el enlace a `#how-it-works`; quitar la maqueta con `SERPPreview` y conservar el cangrejo decorativo. Verificar con `curl` sin JS que el HTML de `/` y `/en` contiene el titular, la etiqueta del campo y los tres beneficios, y que sigue habiendo un solo `h1`.
- [x] 4.3 Ajustar `CtaButtons` (quitar la rama de invitado con "Iniciar sesión" y dejar "Empezar gratis" → `/register` como alternativa) y `FinalCta` para que use `HeroAnalyzeForm` con `source="final"` e `id="final-site-url"`. Verificar con sesión, sin sesión y con `FREE_TOOLS_ENABLED=false` que se ve lo que pide la spec `landing-page`.
- [x] 4.4 Revisar los `data-motion="hero"` del hero nuevo según la spec `landing-motion`. Verificar en el navegador que la entrada dura menos de 1,5 s, que se puede escribir en el campo durante la animación y que con `prefers-reduced-motion` no hay animación.

- [x] 4.5 Crear `components/landing/HeroCrab.tsx` (decisión 12) y usarlo en `Hero` en lugar del cangrejo estático. Verificar en el navegador el zigzag a 1280 y 360 px, que el campo se puede usar mientras pasa, que se pausa fuera de pantalla, que no hay desplazamiento horizontal y que con `prefers-reduced-motion` se queda quieto.

## 5. Menú público

- [x] 5.1 En `app/layout.tsx`, calcular `navItems` para `es` y `en` (con `publishedContent` para `hasPosts`) y `analyzerEnabled`, y pasárselos a `Header`. Verificar que `npx tsc --noEmit` pasa y que las páginas de la aplicación se ven igual que antes.
- [x] 5.2 Crear `components/navigation/PublicNav.tsx` para escritorio (decisión 9): enlaces, selector de idioma, "Iniciar sesión" como enlace de texto y "Analizar gratis" (o "Empezar gratis" sin analizador). En `Header`, usarlo cuando `routeLanguageForPath(pathname)` no sea `null`, sin sesión; con sesión, mostrar los enlaces públicos junto a los accesos de la aplicación. Verificar en `/`, `/en`, `/auditoria-seo-gratis`, `/login` y `/dashboard` lo que pide la spec `public-navigation`.
- [x] 5.3 Añadir el menú plegable para móvil con estado propio, `aria-expanded`, `aria-controls`, cierre con Escape y al elegir un enlace. Verificar a 360 px que no hay desplazamiento horizontal y que el menú se abre, se recorre y se cierra solo con teclado.
- [x] 5.4 Hacer que "Analizar gratis" del menú lleve a `#hero-analyzer` y enfoque `hero-site-url`, también desde el blog y las páginas de contenido. Verificar desde `/` y desde `/auditoria-seo-gratis`.

## 6. Barra inferior en móvil

- [x] 6.1 Crear `components/landing/MobileActionBar.tsx` (decisión 10) con los elementos en un array, mostrarla en `Landing` solo sin sesión y con el analizador activo, y añadir `pb-16 sm:pb-0` al `main`. Verificar a 360 px que la barra está fija, que el pie se lee entero, que no aparece en escritorio ni con `FREE_TOOLS_ENABLED=false`, y que su botón lleva al campo del hero.

## 6b. Sin sección de cifras

- [x] 6.2 Quitar `Stats` de `Landing` (decisión 11), borrar `Stats.tsx`, `home.stats` en los dos idiomas, el contador de `LandingMotion` y `lib/landing/motion.ts` con su test. Verificar con `npm test`, `npm run lint` y `npx tsc --noEmit`, y que `/` y `/en` pasan del hero a "Cómo funciona".

## 7. Comprobación final

- [x] 7.1 Ejecutar `npm test`, `npm run lint` y `npm run build` en `apps/web` sin errores.
- [x] 7.2 Recorrer el embudo en `/` y `/en` con la analítica aceptada: un envío desde el hero, otro desde la llamada final y otro desde `#free-tools`. Verificar en la red (o en GA DebugView) que `free_analysis_start` lleva `source` `hero`, `final` y `section` sin la URL, y que sin consentimiento no se envía nada.
- [x] 7.3 Revisar visualmente el hero, el menú (escritorio y móvil) y la barra con el tema `cupcake-blue`: solo tokens del tema (`primary`, `base-*`, `success`), sin colores fijos, contraste AA en el botón y en los enlaces.

## Workflow follow-up

- Archivar antes `landing-page-redesign`, `landing-gsap-animations` y `free-tools`, para que existan las specs principales que este cambio modifica.
- Avisar a `08-agencias`, `11-herramientas` y `04-legal-confianza` de los puntos de extensión: `publicNavItems` y los elementos de `MobileActionBar`.
