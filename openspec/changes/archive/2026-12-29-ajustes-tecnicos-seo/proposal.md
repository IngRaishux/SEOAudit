# Proposal

## Why

Cuando alguien comparte seobab.com en redes o en un chat, no aparece ninguna imagen: el sitio no declara `og:image` ni tarjeta de X. Además hay detalles técnicos que restan calidad a lo que ven Google y los buscadores con IA:

- La vista previa SERP de la demo mete `<h2>` y `<h4>` en la landing, y esos títulos de ejemplo se mezclan con los encabezados reales de la página.
- La portada aparece como `https://seobab.com` en canonical, `og:url` y hreflang, pero como `https://seobab.com/` en el sitemap, el JSON-LD y `llms.txt`.
- El JSON-LD de la organización no dice cómo contactarla ni declara las preguntas frecuentes que ya se muestran en la landing y en la página para agencias.

Ahora que existen la página de contacto y el correo `contactus@seobab.com` (04-legal-confianza), ya hay datos reales para completar el JSON-LD.

## What Changes

- **Imagen para redes**: una imagen Open Graph de 1200×630 generada con `next/og` para cada landing (`/`, `/en`) y para la página de agencias (`/agencias`, `/en/agencies`), cada una con su propio titular y los colores de `cupcake-blue`. Las demás páginas públicas usan la imagen de la landing de su idioma. Todas las páginas públicas declaran `twitter:card` = `summary_large_image`.
- **Encabezados de la vista previa SERP**: el título de ejemplo y las etiquetas "Escritorio"/"Móvil" de `SERPPreview` dejan de ser encabezados (`<h2>`, `<h4>`) y pasan a texto con el mismo estilo. El cambio se ve también en el panel, donde se usa el mismo componente.
- **URL de la portada sin barra final**: el sitemap, el JSON-LD y `llms.txt` escriben la portada como `https://seobab.com`, igual que la canonical, `og:url` y hreflang que genera Next.js. Las demás rutas ya coinciden.
- **JSON-LD de la organización**: el nodo `Organization` añade `logo` (el logo de la marca) y `contactPoint` con el correo de contacto, los idiomas `es` y `en` y un enlace a la página de contacto del idioma.
- **Preguntas frecuentes en JSON-LD**: la landing y la página de agencias, en los dos idiomas, añaden un nodo `FAQPage` con las mismas preguntas y respuestas que se muestran.
- **robots.txt**: se quita la línea `Host:`, que Google ignora.

Fuera de este cambio:

- **Caché estática de las páginas de marketing (14.6)**: irá en un cambio aparte. Exige separar el layout de marketing, mover el idioma al middleware y pasar la sesión del menú y del hero al cliente.
- **Dominio `www` (14.2)**: no lleva código. Se configura en Vercel (redirección 308 de `www.seobab.com` a `seobab.com`) y en el DNS de Cloudflare.
- **`sameAs`**: no hay perfiles en redes sociales.
- **`offers` y precios** en el JSON-LD: los precios siguen como "[precio a confirmar]".
- **`aggregateRating`**: no hay reseñas.
- **Logo del encabezado (14.7)**: ya está bien. El enlace lleva `aria-label="SEObab"`.

## Capabilities

### New Capabilities
- `public-seo-metadata`: metadatos públicos para buscadores y redes. Cubre la imagen Open Graph y la tarjeta de X, la forma única de la URL de la portada, el JSON-LD de la organización con su contacto, el `FAQPage` de las páginas con preguntas frecuentes y `robots.txt`.
- `serp-preview`: la vista previa del resultado en Google (escritorio y móvil) que se usa en la demo de la landing, en el analizador gratuito y en el panel. Aquí se define que no aporta encabezados a la página que la contiene.

### Modified Capabilities
(ninguna)

## Impact

- **Archivos nuevos**: `app/opengraph-image.tsx`, `app/en/opengraph-image.tsx`, `app/agencias/opengraph-image.tsx`, `app/en/agencies/opengraph-image.tsx` y un componente común para la imagen (`lib/seo/ogImage.tsx`).
- **Archivos que cambian**:
  - `lib/landingMetadata.ts`: tarjeta de X e imagen por defecto en `pageMetadata`.
  - `lib/seo/publicSeo.ts`: URL de la portada, `Organization`, `FAQPage` y `robots`.
  - `app/page.tsx`, `app/en/page.tsx` y las páginas de agencias, que pasan las preguntas al JSON-LD.
  - `components/SERPPreview.tsx`.
  - Las pruebas de `publicSeo`.
- **Dependencias**: ninguna nueva. `next/og` viene con Next.js.
- **Sin cambios** en la base de datos, las API ni las variables de entorno.
