# Proposal

## Why

Solo hay dos landings de captación (gratis y WordPress), ambas en español y genéricas. Los dueños de hoteles, clínicas, restaurantes y tiendas buscan "SEO para <su sector>" y quieren ver su caso: qué schema necesitan y cómo aparecer en Google y en las respuestas de la IA. La home ya usa esos sectores como ejemplos, pero no hay una página que los atienda.

## What Changes

- **Cuatro landings por sector, en español e inglés** (8 MDX), como páginas de contenido:
  - `/seo-para-hoteles` y `/en/seo-for-hotels`;
  - `/seo-para-clinicas-y-consultorios` y `/en/seo-for-clinics`;
  - `/seo-para-restaurantes` y `/en/seo-for-restaurants`;
  - `/seo-para-tiendas-en-linea` y `/en/seo-for-online-stores`.

  Cada una tiene esta estructura:
  - problemas típicos del sector;
  - qué detecta SEObab, distinguiendo el análisis gratis (status, title, description, H1 y canonicals) de la revisión GEO del panel con cuenta gratis;
  - un ejemplo de JSON-LD del sector;
  - preguntas frecuentes;
  - el analizador incrustado.

  No llevan testimonios.
- **Bloques de código en el MDX.** Los bloques de código (para el JSON-LD) y el código en línea tienen estilos del tema.
- **Más tipos en la revisión GEO.** El perfil del negocio y la revisión de datos estructurados reconocen:
  - `Restaurant` y `CafeOrCoffeeShop` (como `FoodEstablishment`);
  - `MedicalClinic`, `Dentist` y `Physician` (como `MedicalBusiness`);
  - `Store` (como `LocalBusiness`);
  - `OnlineStore` (como `Organization`).

  Cada tipo tiene sugerencias propias del sector, por ejemplo `servesCuisine`, `hasMenu` o `medicalSpecialty`. Así, lo que prometen las landings de restaurantes, clínicas y tiendas es cierto.

Fuera de este cambio:
- **Landings por plataforma** (Shopify, Wix, Next.js y Tiendanube) y la traducción al inglés de las dos landings que ya existen.
- **Schema de producto** (`Product`, `Offer`). La landing de tiendas no lo promete.
- **Detectar el sector automáticamente** al crear el perfil: el usuario elige el tipo.
- **Testimonios.**

## Capabilities

### New Capabilities
- `sector-landings`: las landings por sector, con sus rutas en los dos idiomas, su estructura y la honestidad de lo que prometen.
- `geo-business-types`: el catálogo de tipos de negocio que reconocen el perfil y la revisión de datos estructurados, con su familia y sus sugerencias por tipo.

### Modified Capabilities
(ninguna)

El catálogo de tipos lo define hoy `business-profile`, dentro del cambio sin archivar `geo-schema-and-llms`. `geo-business-types` lo amplía. Hay que actualizar ese texto al archivar los dos cambios (ver design, riesgos).

## Impact

- **Contenido:** 8 archivos MDX en `content/paginas/{es,en}`.
- **MDX:** `components/content/mdxComponents.tsx` (`pre` y `code`).
- **GEO:** `lib/geo/rules.ts` (tipos, familias y sugerencias por tipo) y sus tests, la lista de tipos y la organización padre de `components/geo/ProfileSection.tsx`, y el enum de `lib/geo/profile.ts`, que se toma de `SUPPORTED_TYPES`.
- **i18n:** ninguno nuevo. Los nombres de los tipos se muestran tal cual, como hoy.
- **Sitemap, hreflang, `llms.txt` y pie:** sin código, la infraestructura de contenido los incluye sola.
- Sin migraciones: los perfiles existentes usan tipos que siguen siendo válidos.
