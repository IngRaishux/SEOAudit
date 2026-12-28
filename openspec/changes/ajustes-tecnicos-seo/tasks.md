# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. URL de la portada y robots

- [x] 1.1 En `lib/seo/publicSeo.ts`, sustituir `absolute()` por `publicUrl(path)`, que devuelve el `origin` sin barra cuando la ruta es la raíz (design, decisión 3). Usarla en `siteNodes()`, `landingJsonLd()`, `sitemapEntries()` y `buildLlmsTxt()`. Actualizar `lib/seo/publicSeo.test.ts`: la portada aparece como `https://seobab.com` en el sitemap, en `llms.txt` y en el JSON-LD, y nunca como `https://seobab.com/`. Verificar con `npx vitest run lib/seo`.
- [x] 1.2 Quitar `host` de `robotsConfig()` y añadir a la prueba que no está y que `sitemap` sigue siendo `https://seobab.com/sitemap.xml`. Verificar con `npx vitest run lib/seo`.

## 2. JSON-LD de la organización y preguntas frecuentes

- [x] 2.1 Hacer que `siteNodes(lang)` reciba el idioma y añadir a `Organization` `logo` (`/brand/seobab-logo.svg`) y `contactPoint` con `CONTACT_ADDRESS`, `availableLanguage: ['es', 'en']` y la URL de `legalPath('contact', lang)`, sin `url` si no existe (design, decisión 4). Pasar el idioma desde `landingJsonLd`, `contentJsonLd` y `agencyJsonLd`. Probar que `/en` lleva `/en/contact` y que ninguna salida contiene `sameAs`, `offers`, `price` ni `aggregateRating`.
- [x] 2.2 Crear `agencyFaqItems(lang)` en `lib/agencies/`, que devuelve las preguntas con `{{editor}}` y `{{viewer}}` ya sustituidos, y usarla en `components/agencies/AgencyFaq.tsx` (design, decisión 5). Verificar con `npx tsc --noEmit` que el render no cambia y que ninguna respuesta contiene `{{`.
- [x] 2.3 Añadir `faqNode(url, items)` y meter un `FAQPage` en `landingJsonLd(lang)` (con `home.faq.items`) y en `agencyJsonLd(lang)` (con `agencyFaqItems(lang)`). Probar en los dos idiomas que el número de `Question` es igual al de preguntas visibles, que cada `acceptedAnswer.text` coincide y que no queda `{{`. Verificar con `npx vitest run lib/seo`.

## 3. Imagen para redes

- [x] 3.1 Añadir las claves `ogImage` (`eyebrow`, `title`, `subtitle`, `alt`) a `home` y `agencies` en `lib/i18n/ui.ts`, en español e inglés. Usar los titulares que propone el design en "Open Questions" (los textos se pueden cambiar después). Verificar con `npx tsc --noEmit`.
- [x] 3.2 Crear `lib/seo/ogImage.tsx` con `renderOgImage({ eyebrow, title, subtitle })` sobre `ImageResponse` de `next/og`, a 1200×630, con los colores de `cupcake-blue` convertidos a hex en una constante comentada y la marca como texto (design, decisión 1). Crear `app/opengraph-image.tsx`, `app/en/opengraph-image.tsx`, `app/agencias/opengraph-image.tsx` y `app/en/agencies/opengraph-image.tsx`, que exportan `size`, `contentType` y `alt` y llaman a `renderOgImage` con sus textos. Verificar en `next dev` que las cuatro URLs devuelven un PNG de 1200×630 legible y con los acentos bien.
- [x] 3.3 En `lib/landingMetadata.ts`, añadir `image?: string` a `PageMetadataInput`, con la imagen de la landing del idioma por defecto, más `openGraph.images` con `width`, `height` y `alt`, y `twitter: { card: 'summary_large_image' }` (design, decisión 2). `agencyMetadata` usa la imagen de agencias. Verificar con `npx tsc --noEmit` y en el HTML de `/`, `/en/agencies` y una página de contenido en inglés:
  - hay exactamente un `og:image`, que apunta a la imagen correcta;
  - hay un `og:image:alt`;
  - `twitter:card` es `summary_large_image`.

  Si aparecen dos `og:image`, aplicar la alternativa del design.
- [x] 3.4 Ejecutar `npm run build` en `apps/web` y comprobar en la salida que las cuatro rutas `opengraph-image` son estáticas. Si no lo son, añadir `export const dynamic = 'force-static'` a esos archivos y volver a construir.

## 4. Vista previa SERP

- [x] 4.1 En `components/SERPPreview.tsx`, cambiar los dos `<h4>` ("Escritorio"/"Móvil") y los dos `<h2>` del título por `<p>`, con las mismas clases (design, decisión 6). Verificar:
  - en el navegador, que la demo de `/`, el analizador gratuito y la vista previa del panel se ven igual que antes;
  - en el HTML de `/`, que no quedan `<h2>` ni `<h4>` dentro de la vista previa.

## 5. Verificación final

- [x] 5.1 Ejecutar `npx tsc --noEmit` y `npx vitest run` en `apps/web` sin errores. Pasar `/` y `/agencias` por el validador de schema.org (validator.schema.org) pegando el HTML servido en local, y comprobar que `Organization`, `FAQPage` y `WebPage` no tienen errores.

## Workflow follow-up

- Tras el despliegue, revisar la vista previa de `https://seobab.com` y `https://seobab.com/agencias` con el depurador de compartir de LinkedIn o el de Facebook, y en un chat (WhatsApp o Slack).
- Configurar `www.seobab.com` en Vercel con redirección 308 a `seobab.com`, y su CNAME en Cloudflare (14.2, sin código).
- Abrir el cambio aparte de caché estática de las páginas de marketing (14.6).
