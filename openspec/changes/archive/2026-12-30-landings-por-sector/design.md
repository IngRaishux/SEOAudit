# Design

## Context

- **Contenido.** Las landings son páginas de tipo `page`, como `auditoria-seo-gratis` y `auditoria-seo-wordpress`. La infraestructura de contenido ya da la ruta, la canonical, el hreflang (con `translation`), el sitemap, el `llms.txt`, el enlace en el pie (`navTitle`) y la `og:image` de la landing del idioma. `<Analizador />` incrusta el análisis gratuito en el idioma del MDX.
- **MDX.** `mdxComponents` no define estilos para `pre` ni `code`: un bloque de JSON-LD saldría con los estilos del navegador y desbordaría en móvil.
- **Análisis gratuito.** Revisa status, title, description, H1, canonicals y archivos de WordPress, sin renderizar JavaScript. No revisa JSON-LD.
- **GEO.** Solo en el panel, con cuenta. `lib/geo/rules.ts` define:
  - `SUPPORTED_TYPES`, que es el enum del perfil (`lib/geo/profile.ts`) y el selector de `ProfileSection`;
  - `PARENT`, la cadena de herencia;
  - `RULES`, las propiedades requeridas, recomendadas y extra por familia.

  `audit.ts` cuenta las `rec` para el estado y lista las `extra` como sugerencias. `merge.ts` y `ProfileSection` deciden qué datos locales (dirección, geo, horario) se usan según `familyOf()`. `entityFragment()` da `#business` u `#organization` según la familia.

## Goals / Non-Goals

**Goals:**
- Cuatro landings de sector, en español e inglés, cuyas promesas sean ciertas.
- Que restaurantes, clínicas y tiendas tengan su tipo en el perfil y en la revisión, con sugerencias propias.

**Non-Goals:**
- Landings por plataforma y traducción de las dos landings existentes.
- `Product` y `Offer`, la detección automática del sector, testimonios y nuevos datos del perfil (por ejemplo, editar `servesCuisine` en el perfil).

## Decisions

### 1. Herencia de los tipos nuevos
En `PARENT`:
- `FoodEstablishment → LocalBusiness`, con `Restaurant` y `CafeOrCoffeeShop` debajo;
- `MedicalBusiness → LocalBusiness`, con `MedicalClinic`, `Dentist` y `Physician` debajo;
- `Store → LocalBusiness`;
- `OnlineStore → Organization`.

`FoodEstablishment` y `MedicalBusiness` solo son eslabones: no entran en `SUPPORTED_TYPES`, para que el selector no se llene de tipos abstractos.

Así, `familyOf()` devuelve `LocalBusiness` u `Organization`. `merge.ts`, `entityFragment` y la prioridad de `audit.ts` funcionan sin cambios. `ProfileSection` cambia solo en la organización padre (decisión 3).

En schema.org, `OnlineStore` hereda de `OnlineBusiness`, que hereda de `Organization`. Se modela directo bajo `Organization` porque `OnlineBusiness` no aporta reglas.

### 2. Sugerencias por tipo
Se añade `TYPE_EXTRA: Partial<Record<string, string[]>>` y `rulesFor(type)` devuelve las reglas de la familia con `extra` ampliado: primero las de la familia y después las del tipo, sin duplicados. Para un subtipo, se suman las de su cadena; por ejemplo, `Dentist` toma las de `MedicalBusiness` si las hubiera.
- `Restaurant`, `CafeOrCoffeeShop`: `servesCuisine`, `hasMenu`, `acceptsReservations`, `openingHoursSpecification`.
- `MedicalClinic`, `Dentist`, `Physician`: `medicalSpecialty`, `openingHoursSpecification`.
- `Store`: `openingHoursSpecification`, `paymentAccepted`.
- `OnlineStore`: `paymentAccepted`.

Son `extra` y no `rec`, porque el perfil no puede rellenarlas todavía. Si contaran para el estado, ninguna entidad del sector podría quedar en `ok`.

### 3. El selector de tipos
`ProfileSection` sigue recorriendo `SUPPORTED_TYPES`, ahora con los siete tipos nuevos, en este orden: `Organization`, `OnlineStore`, `LocalBusiness`, `Store`, `Restaurant`, `CafeOrCoffeeShop`, `MedicalClinic`, `Dentist`, `Physician` y la familia de alojamiento. Los nombres se muestran tal cual, como hoy. El tipo `SupportedType` se amplía solo.

La organización padre se elige entre las entidades de la familia `Organization`, no solo las de tipo `Organization`: así, una `OnlineStore` puede ser la padre de sus tiendas físicas (`Store`), como recomienda la landing de tiendas. El filtro pasa a `parentCandidates()` en `lib/geo/profile.ts` para poder probarlo. `merge.ts` ya escribe el `@type` del padre, así que el JSON-LD generado no cambia.

### 4. Estilos de código en MDX
En `mdxComponents`:
- `pre`: `my-6 overflow-x-auto rounded-box bg-base-200 p-4 text-sm leading-relaxed` y `not-prose`;
- `code`, en línea: `rounded bg-base-200 px-1.5 py-0.5 font-mono text-[0.9em]`.

Dentro de `pre`, el `code` hereda los estilos del bloque: el `code` de un bloque no recibe el fondo extra, y eso se detecta porque trae una `className` `language-*`. Sin resaltado de sintaxis, para no añadir dependencias.

### 5. Slugs, títulos y textos
| Sector | ES | EN | navTitle ES / EN |
|---|---|---|---|
| Hoteles | `seo-para-hoteles` | `seo-for-hotels` | SEO para hoteles / SEO for hotels |
| Clínicas | `seo-para-clinicas-y-consultorios` | `seo-for-clinics` | SEO para clínicas / SEO for clinics |
| Restaurantes | `seo-para-restaurantes` | `seo-for-restaurants` | SEO para restaurantes / SEO for restaurants |
| Tiendas | `seo-para-tiendas-en-linea` | `seo-for-online-stores` | SEO para tiendas en línea / SEO for online stores |

- Cada MDX tiene entre 700 y 1,000 palabras, con `## Problemas típicos de <sector>`, `## Qué detecta SEObab`, `## Ejemplo de JSON-LD para <sector>`, `## Preguntas frecuentes` y `## Audita tu sitio`, que lleva `<Analizador />` y `<CupoRastreo />`.
- El ejemplo de JSON-LD usa datos ficticios evidentes ("Hotel Ejemplo", `https://ejemplo.com`, teléfono `+52 55 0000 0000`) y solo propiedades de las reglas del tipo.
- La landing de tiendas usa `OnlineStore` (o `Store` si hay tienda física) y explica que el schema de producto se gestiona desde la plataforma de la tienda.
- "Qué detecta SEObab" separa el análisis gratis de la revisión del panel con cuenta gratis, y enlaza a `/register` y a `/herramientas/generador-llms-txt` (o su versión en inglés).

### 6. Pie de página
El pie lista todas las páginas `page` publicadas que no son de empresa, así que pasa de 2 a 6 enlaces en español y de 0 a 4 en inglés. Se acepta así. Si molesta, más adelante se puede añadir una columna "Sectores" con un campo de frontmatter.

## Risks / Trade-offs

- **Contradicción con `geo-schema-and-llms`** → Su spec `business-profile` (sin archivar) enumera el catálogo antiguo. Al archivar ese cambio hay que actualizar esa lista o archivarlo antes que este y dejar que `geo-business-types` sea la fuente del catálogo. Queda anotado en el seguimiento de `tasks.md`.
- **Promesas de las landings** → La spec exige separar lo gratis de lo que requiere cuenta. La revisión final de cada texto comprueba cada afirmación contra el código (`lib/free/issues.ts` y `lib/geo/rules.ts`).
- **Las sugerencias por tipo no se pueden rellenar desde el perfil** → Se muestran como sugerencia para añadir a mano en el sitio. Editarlas en el perfil queda para más adelante.
- **Contenido extenso** → Las páginas pueden publicarse una por una con `draft: true` en producción.

## Migration Plan

Sin migración. Los perfiles guardados usan tipos que siguen en el catálogo. Para revertir basta con revertir el commit, siempre que nadie haya guardado un perfil con un tipo nuevo; si ya lo hay, ese perfil dejaría de validar. En ese caso, se cambia el tipo a `LocalBusiness` con un script.
