## Context

- La landing (`components/landing/Landing.tsx`) es un componente de servidor. Lee la sesión con `getServerSession` y recibe `lang`. Sus textos viven en `translations[lang].home` (`lib/i18n/ui.ts`).
- Las rutas públicas en inglés cuelgan de `app/en/`. El idioma de la ruta lo fija `routeLanguageForPath`: `/agencias` da `es` y `/en/agencies` da `en`, sin tocar nada. El header muestra el menú público en cualquier ruta que no sea de la aplicación.
- `app/[slug]` y `app/en/[slug]` sirven las páginas MDX. Una carpeta estática como `app/agencias` tiene prioridad sobre `[slug]`. Aun así:
  - `lib/seo/privatePaths.test.ts` exige que toda carpeta de primer nivel de `app/` sea privada o esté en `PUBLIC_SEGMENTS`;
  - `lib/content/validate.ts` reserva los slugs de rutas existentes con `RESERVED_SEGMENTS`.
- Los metadatos salen de `pageMetadata` (`lib/landingMetadata.ts`), que ya admite alternativas de idioma.
- `lib/seo/publicSeo.ts` reúne en `publicRoutes()` lo que entra en el sitemap y en `llms.txt`, y arma el JSON-LD de las páginas de contenido (`WebPage` con `BreadcrumbList`).
- `lib/landing/plans.ts` define `PLANS` y `planHref(id, { isAuthenticated, analyzerEnabled })`. Hoy la tarjeta Agencia va a `/register`.
- Los roles reales son `owner`, `admin`, `editor` y `viewer` (`lib/auth/permissions.ts`). Sus nombres traducidos ya existen en `ui.ts`: "Propietario", "Administrador", "Editor" y "Colaborador". Ojo: la pestaña "agencias" de los ejemplos de uso dice "propietario, administrador y miembro", que no coincide con la aplicación.
- Funciones que sí existen para una agencia:
  - organizaciones con invitaciones y roles;
  - generación masiva de sugerencias (`GenerationJob`);
  - exportar la tabla de páginas a PDF o Excel (`lib/sitePages/export.ts`);
  - GEO: perfil, JSON-LD y `llms.txt`.

## Goals / Non-Goals

**Goals:**
- Una página por idioma, renderizada en el servidor, que explique la oferta a una agencia con solo lo que ya existe.
- Una calculadora de ahorro útil sin JavaScript y sin enviar datos.
- Conectar la página: menú, pie, tarjeta Agencia, sitemap, `llms.txt` y JSON-LD.

**Non-Goals:**
- Prueba de 14 días, demo, plan a medida, marca propia, programa de partners o afiliados, y testimonios.
- Reauditorías programadas y exportar a Google Sheets (roadmap del punto 8).
- Selector ES/EN en el header de esta página: la especificación lo reserva a la landing. Las alternativas van por hreflang.
- Animaciones con GSAP: la página es estática y solo usa las clases del tema.
- Cambiar la pestaña "agencias" de los ejemplos de uso de la landing (ver Riesgos).

## Decisions

### 1. Página propia en React, no MDX
La página va en `app/agencias/page.tsx` y `app/en/agencies/page.tsx`. Las dos llaman a `<AgencyLanding lang>` (`components/agencies/AgencyLanding.tsx`), un componente de servidor como `Landing`.

Por qué no MDX: la calculadora, la tarjeta de plan compartida con `Plans` y las acciones según la sesión necesitan componentes y datos de sesión. Además, el pie de página del contenido MDX lo listaría como "Recurso".

**Alternativa descartada:** un MDX con componentes nuevos en `mdxComponents`. Mezcla una página comercial con el sistema de contenido y hereda el layout de artículo.

### 2. Rutas y slugs reservados
`lib/agencies/paths.ts` exporta `AGENCY_PATHS = { es: '/agencias', en: '/en/agencies' }` y `agencyPath(lang)`.

Cambios para que las rutas convivan con el contenido:
- se añade `agencias` a `PUBLIC_SEGMENTS` en el test de `privatePaths`;
- se añaden `agencias` y `agencies` a `RESERVED_SEGMENTS` en `lib/content/validate.ts`.

Sin el segundo cambio, un MDX con slug `agencies` en inglés quedaría tapado por la ruta estática sin aviso.

### 3. Estructura de componentes
Todos los componentes van en `components/agencies/` y reciben `texts = translations[lang].agencies`:
- `AgencyHero`: título, subtítulo "Organizaciones separadas, roles por equipo y sugerencias con IA. En español e inglés." y la acción. Como imagen usa la maqueta de organizaciones ficticias de la pestaña "agencias" de `UseCases`, extraída a un componente compartido `OrgsMockup` para no duplicarla.
- `AgencyProblems`: tres tarjetas (hojas de cálculo, herramientas en inglés, reportes manuales).
- `AgencyFeatures`: cinco tarjetas con icono de Remix. La de roles toma los nombres de `translations[lang]` de la aplicación, no de un texto propio.
- `AgencyGeoPitch`: el argumento "vende GEO como un servicio nuevo", con un fragmento de `llms.txt` de ejemplo como en los ejemplos de uso.
- `SavingsCalculator`: componente cliente (decisión 4).
- `AgencyPlan` (decisión 5).
- `AgencyFaq`: `<details>`/`<summary>` como `Faq`, para que funcione sin JavaScript. Cinco preguntas:
  - ¿Cada cliente ve solo lo suyo?
  - ¿Puedo invitar a mi equipo y a mi cliente?
  - ¿Cuánto cuesta?
  - ¿Qué es GEO y por qué venderlo?
  - ¿En qué idiomas está?
- `AgencyFinalCta`.
- Además se reutiliza `Footer` con `onLanding={false}`.

La acción compartida `AgencyCta` (cliente) recibe `isAuthenticated` y `placement`. Sin sesión pinta "Crear cuenta gratis" hacia `/register` y emite el evento. Con sesión pinta "Ir al panel" hacia `/dashboard` y no emite nada.

### 4. Calculadora de ahorro
La lógica pura va en `lib/agencies/savings.ts`:
- `calculateSavings({ clients, manualHours, toolHours, hourlyRate })` devuelve `{ hours, amount }`, con `hours = clients × max(0, manualHours − toolHours)` y `amount = hours × hourlyRate`;
- `SAVINGS_LIMITS` define los rangos: clientes 1–500, horas 0–200 con paso 0.5, tarifa 0–100,000;
- `isValidSavingsInput` valida la entrada.

Detalles del componente:
- **Valores iniciales:** 10 clientes, 6 h manuales, 1 h con SEObab, y una tarifa de 500 (MXN) o 30 (USD).
- **Sin JavaScript:** el servidor renderiza el resultado de esos valores.
- **Campos:** `input type="number"` con `min`, `max` y `step`. Si un valor es inválido, se conserva el último resultado válido y el campo muestra su rango con `aria-invalid`.
- **Resultado:** está en un `aria-live="polite"`. El dinero se formatea con `Intl.NumberFormat` (`es-MX`/MXN o `en-US`/USD, sin decimales) seguido del código: "$19,200 MXN" o "$1,200 USD".
- **Aviso:** "Estimación con tus datos, a una auditoría por cliente al mes."
- **Privacidad:** nada sale del navegador. El evento de uso (decisión 7) se emite solo con el primer cambio.

**Alternativa descartada:** suponer un porcentaje fijo de ahorro. Sería una promesa de producto sin datos. Pedir las horas con SEObab deja la suposición en manos del visitante.

### 5. Plan Agencia compartido con la landing
Se extrae de `Plans.tsx` la tarjeta a `components/landing/PlanCard.tsx`. Las dos páginas la usan con el plan `agency` de `PLANS`, así precio y funciones no se desincronizan. En `/agencias` la acción es `AgencyCta` con `placement="plan"` y debajo va `plans.launchNote`.

`planHref` recibe `lang`: sin sesión, `agency` devuelve `agencyPath(lang)`. El texto de esa tarjeta en la landing pasa a "Ver plan para agencias" / "See the agency plan".

### 6. Navegación, pie y SEO técnico
**Menú:** `PublicNavKey` gana `agencies` y `publicNavItems` lo inserta después de `plans`. El destino siempre existe: es una ruta estática en los dos idiomas. Textos: `publicNav.agencies` es "Para agencias" en español y "For agencies" en inglés.

**Menú plegable hasta `lg`:** con cuatro enlaces el header no cabe entre 640 y unos 850 px (ya se desbordaba con tres). El menú plegable pasa de `sm` a `lg`, y entre los dos cortes se mantiene "Analizar gratis" a la vista, porque la barra inferior de la landing solo existe por debajo de `sm`. Con sesión el corte es `xl`: los enlaces comparten fila con el nombre de usuario y los accesos de la aplicación, y el nombre se recorta. **Alternativa descartada:** compactar los enlaces; se probó y no basta.

**Pie:** un enlace "Para agencias" en el bloque de producto de `Footer`.

**Metadatos:** `agencyMetadata(lang)` en `lib/landingMetadata.ts` llama a `pageMetadata`, con `path: agencyPath(lang)`, `alternates` de las dos rutas y título y descripción de `agencies.meta`. Borrador:
- título: "SEObab para agencias: auditoría SEO y GEO de todos tus clientes";
- descripción: menos de 160 caracteres.

**`publicRoutes`:** añade las dos rutas con prioridad 0.9, frecuencia `monthly` y alternativas. Por eso entran en `sitemap.xml` y en `llms.txt`. En `llms.txt` hay que comprobar que la sección principal las lista, y si no, añadirlas a mano.

**JSON-LD:** `agencyJsonLd(lang)` en `publicSeo.ts` sigue el patrón de `contentJsonLd`: un `WebPage` con `isPartOf` el `WebSite`, `publisher` la `Organization`, y un `BreadcrumbList` Inicio → Para agencias. No lleva `offers`, porque no hay precios.

### 7. Analítica
En `AnalyticsEvents` se añaden:
- `agency_cta_click: { placement: 'hero' | 'plan' | 'final' }`;
- `agency_calculator_use: Record<string, never>`.

El segundo se emite una vez por carga, con un `useRef` en la calculadora. Los dos pasan por `trackEvent`, que ya respeta el consentimiento y las URLs medidas (`/agencias` es pública).

La política de privacidad (`politica-de-privacidad.mdx` y `privacy-policy.mdx`) añade las dos acciones a su lista y aclara que las cifras de la calculadora no se envían.

## Risks / Trade-offs

- **Los textos comerciales aún no los revisa nadie.** → Van en `ui.ts`, en un único sitio por idioma, para corregirlos sin tocar componentes. El título del hero es el de la propuesta.
- **Las cifras de la calculadora parecen una promesa.** → El visitante escribe todas las cifras, los valores iniciales son conservadores y el aviso dice que es una estimación.
- **La pestaña "agencias" de los ejemplos de uso dice "miembro" en lugar de los roles reales.** → No se toca en este cambio. Se apunta como ajuste de texto pendiente en las tareas, para no modificar la spec de `landing-page`.
- **Más rutas dinámicas.** → Como la landing, la página lee la sesión y es dinámica. El punto 14.6 (caché) la tratará junto con la landing.
- **Conflicto con contenido futuro.** → Lo cubren los slugs reservados (decisión 2).

## Migration Plan

No hay datos ni API que migrar. Se despliega con la rama. Para volver atrás basta con revertir el commit: el enlace de la tarjeta Agencia vuelve a `/register`.

## Open Questions

- ¿Los valores iniciales de la calculadora (500 MXN/h y 30 USD/h) son razonables para el mercado al que apuntas? Se pueden ajustar sin tocar la spec.
