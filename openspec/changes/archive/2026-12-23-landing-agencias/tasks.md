# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. Rutas, slugs reservados y calculadora

- [x] 1.1 Crear `lib/agencies/paths.ts` con `AGENCY_PATHS` y `agencyPath(lang)` (design, decisión 2). Añadir `agencias` a `PUBLIC_SEGMENTS` en `lib/seo/privatePaths.test.ts`, y `agencias` y `agencies` a `RESERVED_SEGMENTS` en `lib/content/validate.ts`. Añadir un caso a `lib/content/validate.test.ts`: una página con slug `agencias` falla con el mensaje de slug reservado. Verificar que esos tests pasan con `npx vitest run lib/content lib/seo`.
- [x] 1.2 Crear `lib/agencies/savings.ts` con `calculateSavings`, `SAVINGS_LIMITS`, `isValidSavingsInput` y los valores iniciales por idioma (design, decisión 4), con `lib/agencies/savings.test.ts`. Casos del test:
  - 12 clientes, 5 h, 1 h y tarifa 400 dan 48 h y 19,200;
  - si las horas con SEObab son iguales o mayores que las manuales, el ahorro es 0;
  - rechaza valores negativos, vacíos o fuera de rango.

  Verificar que el test pasa.

## 2. Textos

- [x] 2.1 Añadir `agencies` a `translations.es` y `translations.en` en `lib/i18n/ui.ts`. Incluye:
  - `meta`: título y descripción de menos de 160 caracteres;
  - hero, problemas, funciones, GEO, calculadora (etiquetas, rangos, resultado y aviso de estimación), plan, FAQ (5 preguntas) y llamada final;
  - `publicNav.agencies`: "Para agencias" / "For agencies";
  - el texto "Ver plan para agencias" / "See the agency plan" de la tarjeta Agencia;
  - el enlace del pie.

  No deben aparecer prueba, demo, marca propia, partners ni testimonios. Verificar con `npx tsc --noEmit`: los dos idiomas tienen las mismas claves.

## 3. Página para agencias

- [x] 3.1 Extraer la maqueta de organizaciones de `UseCases.tsx` a `components/landing/OrgsMockup.tsx` y la tarjeta de `Plans.tsx` a `components/landing/PlanCard.tsx` (design, decisiones 3 y 5), sin cambiar lo que se ve. Verificar en `/` y `/en` que la pestaña "agencias" y la sección de planes se ven igual que antes.
- [x] 3.2 Crear `components/agencies/`:
  - `AgencyCta` (cliente);
  - `AgencyHero`, `AgencyProblems`, `AgencyFeatures`, `AgencyGeoPitch`, `AgencyPlan`, `AgencyFaq` y `AgencyFinalCta`;
  - `AgencyLanding`, que lee la sesión y compone las secciones en el orden de la spec con el `Footer`.

  La función de roles toma los nombres de rol de la aplicación. Verificar con `npx tsc --noEmit`.
- [x] 3.3 Crear `components/agencies/SavingsCalculator.tsx` (cliente) con los valores iniciales del idioma, rangos en los inputs, resultado en `aria-live`, moneda MXN o USD y el último resultado válido cuando un campo es inválido. Verificar en el navegador:
  - con 12, 5, 1 y 400 en `/agencias` muestra 48 horas y "$19,200 MXN";
  - con JavaScript desactivado muestra el resultado de los valores iniciales.
- [x] 3.4 Crear `app/agencias/page.tsx` y `app/en/agencies/page.tsx` con `generateMetadata` (`agencyMetadata(lang)` en `lib/landingMetadata.ts`) y `<JsonLd data={agencyJsonLd(lang)} />`. Añadir `agencyJsonLd` a `lib/seo/publicSeo.ts` y probarlo en `publicSeo.test.ts`. Verificar:
  - en `/agencias` y `/en/agencies`, sin sesión y con sesión, las acciones llevan a `/register` o a `/dashboard` según la sesión;
  - el HTML (con `curl`) declara canonical y hreflang, y no contiene "14 días", "demo", "marca propia", "white-label", "partners" ni "afiliados";
  - en un viewport de 360 px no hay desplazamiento horizontal.

## 4. Navegación, planes y SEO

- [x] 4.1 Añadir `agencies` a `PublicNavKey` y a `publicNavItems` después de `plans`, y actualizar `lib/navigation/publicNav.test.ts` (orden y destinos por idioma). Añadir el enlace "Para agencias" al `Footer`. Verificar que el test pasa y que, en el navegador, el menú de escritorio y el plegable de móvil muestran "Para agencias" o "For agencies" según el idioma.
- [x] 4.2 Hacer que `planHref` reciba `lang` y devuelva `agencyPath(lang)` para `agency` sin sesión, con el texto nuevo de la tarjeta. Actualizar `lib/landing/plans.test.ts`. Verificar que el test pasa y que en `/en#plans` la tarjeta Agency lleva a `/en/agencies`.
- [x] 4.3 Añadir las dos rutas a `publicRoutes()` con prioridad 0.9, frecuencia `monthly` y alternativas, y asegurar que `buildLlmsTxt` las lista. Actualizar `lib/seo/publicSeo.test.ts`. Verificar que el test pasa y que `/sitemap.xml` y `/llms.txt` incluyen `/agencias` y `/en/agencies`.
- [x] 4.4 Subir el corte del menú plegable de `sm` a `lg` en `PublicNav.tsx` y `Header.tsx`, con "Analizar gratis" visible desde `sm`. Verificar en `/`, `/en`, `/agencias` y una página de contenido, con y sin sesión, que el header no se sale entre 360 y 1280 px y que el menú se abre con teclado a 768 px.
- [x] 4.5 Con sesión, subir el corte del menú a `xl` y recortar el nombre de usuario en las páginas públicas. Verificar en `/`, `/en`, `/agencias` y `/en/agencies`, de 1023 a 1280 px y con nombres corto, mediano y de 50 caracteres, que el header ocupa una sola línea.
- [x] 4.6 Mostrar el selector ES/EN también en `/agencias` y `/en/agencies`, con enlaces entre las dos (`lib/navigation/languageSwitcher.ts`). Verificar que `lib/navigation/languageSwitcher.test.ts` pasa.

## 5. Analítica y privacidad

- [x] 5.1 Añadir `agency_cta_click` y `agency_calculator_use` a `AnalyticsEvents` y emitirlos (design, decisión 7): el primero en `AgencyCta` sin sesión, y el segundo con el primer cambio de la calculadora, sin cifras. Verificar con `npx tsc --noEmit` y en DebugView de GA4: el hero envía `agency_cta_click` con `placement=hero`, y tres cambios en la calculadora envían un solo `agency_calculator_use`. (Comprobado con `npx tsc --noEmit`; la revisión en DebugView queda pendiente hasta producción.)
- [x] 5.2 Añadir las dos acciones a la lista de la política de privacidad en `content/paginas/es/politica-de-privacidad.mdx` y `content/paginas/en/privacy-policy.mdx`, y aclarar que las cifras de la calculadora no se envían. Actualizar `updatedAt`. Verificar que el build de contenido valida (`npx vitest run lib/content`) y que las dos páginas muestran el texto nuevo.

## 6. Integración

- [x] 6.1 Pasar `npx tsc --noEmit` y `npx vitest run` completos. Recorrer `/`, `/en`, `/agencias`, `/en/agencies` y una página de contenido: el menú, el pie y la tarjeta Agencia llevan a la página de agencias del idioma, y el resto de la landing no cambia.

## Workflow follow-up

- Pendiente fuera de este cambio: la pestaña "agencias" de los ejemplos de uso nombra los roles "propietario, administrador y miembro". Habría que alinearla con los de la aplicación (Propietario, Administrador, Editor y Colaborador).
- Archivar el cambio cuando el usuario lo haya revisado y comprobado.
