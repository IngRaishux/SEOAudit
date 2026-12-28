# Design

## Context

- **Metadatos.** Salen de `pageMetadata()` en `lib/landingMetadata.ts`. Ahí la usan `landingMetadata`, `agencyMetadata` y las páginas de contenido. El layout raíz fija `metadataBase: siteUrl()` y un `openGraph` mínimo.
  - `pageMetadata` construye un `openGraph` completo sin `images`. Next reemplaza el `openGraph` del padre en vez de fusionarlo, así que una imagen declarada en un nivel superior no llega a las páginas que definen el suyo.
- **JSON-LD, sitemap, `llms.txt` y robots.**
  - Todo sale de `lib/seo/publicSeo.ts`.
  - `absolute(path)` usa `new URL(path, siteUrl()).href`, y para `/` devuelve `https://seobab.com/`.
  - `siteNodes()` escribe `${origin}/`.
- **Cómo escribe Next la portada.** Se comprobó con `resolveAbsoluteUrlWithPathname` de `next/dist/lib/metadata`. Next escribe la portada como `result.origin`, sin barra, en canonical, `og:url` y hreflang. Con `trailingSlash: false` no hay forma de cambiarlo solo para la raíz.
- **Preguntas frecuentes visibles.**
  - Landing: `Faq.tsx` muestra `home.faq.items` de `ui.ts`.
  - Agencias: `AgencyFaq.tsx` muestra `agencies.faq.items` y sustituye `{{editor}}` y `{{viewer}}` con `fill()` y los nombres de `team.roles`.
- **`SERPPreview.tsx`.**
  - Usa `<h4>` para "Escritorio"/"Móvil" y `<h2>` para el título de ejemplo.
  - Aparece en tres sitios:
    - `components/landing/UseCases.tsx`: la demo, siempre visible en la landing;
    - `FreeAnalyzer.tsx`;
    - `SiteDetailsTabs.tsx` y `app/sugerence`, en el panel.
- **Contacto y logo.**
  - El correo público es `CONTACT_ADDRESS` (`lib/contact/config.ts`). La ruta de contacto la da `legalPath('contact', lang)` (`lib/content/legal.ts`).
  - El único logo es `public/brand/seobab-logo.svg`, cuadrado y de 800×800.
- **Middleware.** No protege `/opengraph-image`. La protección va por prefijos privados.

## Goals / Non-Goals

**Goals:**
- Que cada página pública tenga imagen para redes y tarjeta grande de X.
- Que la URL de la portada sea idéntica en todas las superficies.
- Completar `Organization` y añadir `FAQPage` sin inventar datos.
- Quitar los encabezados falsos de la vista previa SERP.

**Non-Goals:**
- Caché estática o ISR de las páginas de marketing: irá en un cambio aparte.
- Imagen Open Graph por artículo o por página de contenido.
- `FAQPage` en las páginas MDX.
- Configurar `www` en Vercel y Cloudflare.

## Decisions

### 1. Imágenes con la convención `opengraph-image.tsx` y un componente común
- Se crean cuatro archivos: `app/opengraph-image.tsx`, `app/en/opengraph-image.tsx`, `app/agencias/opengraph-image.tsx` y `app/en/agencies/opengraph-image.tsx`.
- Cada uno exporta `size` (1200×630), `contentType = 'image/png'` y `alt`, y llama a `renderOgImage({ eyebrow, title, subtitle })` de `lib/seo/ogImage.tsx`, que devuelve el `ImageResponse`.
- Los textos salen de `ui.ts`, en una clave nueva `ogImage` dentro de `home` y de `agencies`, en los dos idiomas. Así se mantienen junto al resto de los textos.
- **Colores.** Satori no entiende `oklch()`. El componente usa equivalentes en hex de los tokens de `cupcake-blue`, en una constante con un comentario que diga de qué token sale cada uno:
  - fondo `base-100`;
  - titular `base-content`;
  - franja y marca `primary`;
  - detalle `secondary`.
- **Tipografía.** Se usa la que trae `next/og`, sin descargar fuentes. El logo SVG no se incrusta, porque Satori no garantiza el `<pattern>` que usa. La marca va como texto ("SEObab").
- **Alternativa descartada:** una sola imagen con parámetros por query. Complica las URLs y la caché de la CDN, y no aprovecha la convención de Next.

### 2. Imagen por defecto declarada de forma explícita en `pageMetadata`
- Como el `openGraph` de una página reemplaza al del padre, la imagen se declara directamente.
- `PageMetadataInput` gana `image?: string`, que por defecto es la ruta de la imagen de la landing del idioma (`/opengraph-image` o `/en/opengraph-image`).
- `pageMetadata` añade `openGraph.images` (con `width`, `height` y `alt`) y `twitter: { card: 'summary_large_image' }`.
- `agencyMetadata` pasa la ruta de su propia imagen.
- **Duplicados.** En las rutas que tienen archivo `opengraph-image.tsx`, Next también añade el suyo. Hay que comprobar al aplicar que no quedan dos `og:image`. Si quedan, esas cuatro rutas no pasan `image` y dejan que la convención la ponga.
- **El hash.** La convención añade un hash a la URL, para la caché, y la ruta explícita no lo lleva. Las dos sirven el mismo PNG, así que no tiene efecto para los rastreadores.

### 3. Una función para las URLs absolutas públicas
- `publicSeo.ts` sustituye `absolute()` por `publicUrl(path)`. Esta función resuelve contra `siteUrl()` y, si el resultado es la raíz, devuelve el `origin` sin barra, igual que Next.
- `siteNodes()`, `landingJsonLd()`, `sitemapEntries()` y `buildLlmsTxt()` usan `publicUrl`.
- `canonicalFor` (`lib/content/entries.ts`) no cambia: nunca apunta a la raíz.
- La URL del sitemap en robots (`/sitemap.xml`) tampoco cambia.

### 4. `Organization` con `logo` y `contactPoint`
- `siteNodes(lang)` recibe el idioma para construir la URL de contacto con `publicUrl(legalPath('contact', lang))`.
- `logo` apunta a `publicUrl('/brand/seobab-logo.svg')`.
- `contactPoint`:

  ```
  { '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_ADDRESS,
    availableLanguage: ['es', 'en'], url: <contacto del idioma> }
  ```
- Si `legalPath('contact', lang)` no devuelve nada, `contactPoint` se queda sin `url` pero conserva el correo.
- No se usa `areaServed`: el servicio no se limita a México.
- `contentJsonLd` y `agencyJsonLd` pasan el idioma de la página.

### 5. `FAQPage` desde los mismos textos que se muestran
- Una función `faqNode(url, items)` en `publicSeo.ts` construye:

  ```
  { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: [{ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }] }
  ```
- **Landing.** `landingJsonLd(lang)` añade el nodo con `home.faq.items`.
- **Agencias.** `agencyJsonLd(lang)` añade el nodo con `agencies.faq.items`, pasado por el mismo `fill()` con `team.roles` que usa `AgencyFaq`.
  - Para que el texto no pueda divergir del visible, la sustitución se mueve a una función `agencyFaqItems(lang)` (en `lib/agencies/`). La usan tanto `AgencyFaq` como el JSON-LD.
- Google limita hoy los resultados enriquecidos de FAQ a sitios de gobierno y salud, así que el beneficio es que los buscadores con IA entiendan mejor la página. No se espera un cambio visible en Google.

### 6. `SERPPreview` sin encabezados
- Los `<h4>` de "Escritorio"/"Móvil" pasan a `<p>` con las mismas clases.
- Los `<h2>` del título pasan a `<p>`, con las mismas clases y `role` sin tocar: es un texto normal, no hace falta `role="presentation"`.
- El componente no se divide. El cambio vale igual para la landing y para el panel.

### 7. Robots sin `host`
`robotsConfig()` deja de devolver `host`, y la prueba lo comprueba.

## Risks / Trade-offs

- **[Las imágenes se generan en cada petición]** Con un layout dinámico, Next puede generar la imagen en cada petición. → Las rutas de imagen no leen cookies ni sesión. Se comprobará en el build que salen como estáticas (○). Si no, se añade `export const dynamic = 'force-static'` a esos cuatro archivos.
- **[Dos `og:image` en la misma página]** Ver la decisión 2. → Se comprueba en el HTML de las cuatro rutas con imagen propia.
- **[Logo en SVG]** Google acepta los formatos de Google Imágenes, y SVG está entre ellos. Algunos validadores prefieren PNG. → Si la prueba de resultados enriquecidos lo marca, se añade un PNG en otro cambio.
- **[Cambio en el panel]** `SERPPreview` también se usa en el panel. → Solo cambia la etiqueta, no las clases, así que se ve igual.
- **[Sitemap ya enviado]** En el sitemap la portada pasa de `https://seobab.com/` a `https://seobab.com`. Para HTTP y para Google es la misma URL, así que no hace falta reenviar nada.

## Open Questions

- ¿Qué titulares llevan las imágenes? Propuesta:
  - **Landing:** "Haz que Google y la IA entiendan tu sitio", con el subtítulo "Auditoría SEO y GEO gratis · Sin registro".
  - **Agencias:** "Audita a todos tus clientes en un solo lugar".
  - Las versiones en inglés serían equivalentes.
