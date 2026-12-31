## Why

La home le habla al dueño de un negocio, y a las agencias solo les dedica una pestaña en los ejemplos de uso y la tarjeta Agencia de los planes. Esa tarjeta lleva al registro sin explicar nada más. La multiorganización con roles ya existe y es lo que más distingue a SEObab para una agencia, pero no tiene una página propia a la que enlazar desde el menú, los planes o una campaña.

## What Changes

- Nueva página pública para agencias en `/agencias` (español) y `/en/agencies` (inglés), renderizada en el servidor, con estas secciones:
  - hero "Audita los sitios de todos tus clientes desde un solo panel";
  - problemas de hoy: hojas de cálculo, herramientas en inglés y reportes manuales;
  - funciones que ya existen: multiorganización, roles, generación masiva de sugerencias, exportar a PDF o Excel y GEO;
  - argumento de negocio "vende GEO como un servicio nuevo";
  - calculadora de ahorro;
  - tarjeta del plan Agencia con "[precio a confirmar]";
  - preguntas frecuentes y llamada final.
- La única acción es "Crear cuenta gratis", o "Ir al panel" si hay sesión. No hay prueba de 14 días, demo ni plan a medida.
- No se mencionan reportes con marca propia, el programa de partners ni testimonios, porque no existen.
- La calculadora estima, con los datos que escribe el visitante, las horas y el dinero que ahorra cada mes. Muestra un resultado inicial aunque no haya JavaScript.
- Las dos versiones se declaran como traducción una de la otra (hreflang), entran en `sitemap.xml` y en `llms.txt`, y llevan su JSON-LD.
- El menú público añade "Para agencias" ("For agencies") con destino a la página del idioma. El pie de página también la enlaza.
- La acción de la tarjeta Agencia de los planes de la landing lleva a la página de agencias del idioma en lugar de `/register`.
- Dos eventos nuevos de analítica: clic en "Crear cuenta gratis" de la página de agencias (con el lugar) y uso de la calculadora. La política de privacidad los enumera.

## Capabilities

### New Capabilities
- `agency-landing`: página pública para agencias (contenido, acciones según la sesión, calculadora de ahorro, idiomas, SEO técnico y lo que no debe prometer).

### Modified Capabilities
- `public-navigation`: "Enlaces que solo aparecen si su destino existe" añade "Para agencias" y deja de excluir las agencias. "Menú plegable en móvil" sube su punto de corte de `sm` a `lg` (`xl` con sesión), porque el enlace nuevo no cabe en tableta.
- `landing-i18n-routing`: "Selector de idioma en la landing" se extiende a la página de agencias.
- `landing-plans`: "Acciones de los planes según la sesión": sin sesión, la tarjeta Agencia lleva a la página de agencias.
- `funnel-analytics`: añade los eventos de la página de agencias y modifica "Acciones medidas en la política de privacidad" para enumerarlos.

## Impact

- Rutas nuevas `app/agencias/page.tsx` y `app/en/agencies/page.tsx`. Hay que declararlas públicas en el test de `privatePaths` y reservar sus slugs en la validación de contenido, porque conviven con `[slug]` y `en/[slug]`.
- Componentes nuevos en `components/agencies/`. La lógica de la calculadora va en `lib/agencies/savings.ts`, con tests.
- Cambios en `lib/i18n/ui.ts` (textos en ES y EN), `lib/navigation/publicNav.ts`, `lib/landing/plans.ts`, `components/landing/Footer.tsx`, `lib/seo/publicSeo.ts` (rutas públicas, llms.txt y JSON-LD), `lib/analytics/gtag.ts` y los MDX de la política de privacidad.
- No hay cambios en la API, en los modelos ni en dependencias.
