# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. Tipos de negocio en GEO

- [x] 1.1 En `lib/geo/rules.ts`, añadir los tipos nuevos a `SUPPORTED_TYPES` en el orden de la decisión 3, y en `PARENT` los eslabones `FoodEstablishment` y `MedicalBusiness` (decisión 1). Ampliar `lib/geo/domain.test.ts`:
  - `familyOf('Dentist')` da `LocalBusiness` y `familyOf('OnlineStore')` da `Organization`;
  - `isCompatibleType('Restaurant', 'LocalBusiness')` da `true`;
  - un perfil con `Product` no valida.

  Verificar con `npx vitest run lib/geo`.
- [x] 1.2 Añadir `TYPE_EXTRA` y ampliar `rulesFor` (decisión 2). Añadir una prueba en `lib/geo/audit.test.ts`: un `Restaurant` con lo requerido y lo recomendado, sin `hasMenu`, queda en `ok` y lista `hasMenu` entre las sugerencias; una `MedicalClinic` sin `telephone` queda `incomplete`. Verificar con `npx vitest run lib/geo`.
- [x] 1.3 Comprobar en el navegador, en el panel de un sitio con perfil GEO:
  - el selector muestra los tipos nuevos;
  - cambiar una entidad a `Restaurant` se guarda;
  - la revisión de datos estructurados muestra las sugerencias del tipo.

  Verificar también con `npx tsc --noEmit`.

- [x] 1.4 Permitir elegir una `OnlineStore` como organización padre (decisión 3): `parentCandidates()` en `lib/geo/profile.ts`, usado por `ProfileSection`, con su prueba en `lib/geo/profile.test.ts`. Verificar con `npx vitest run lib/geo` y `npx tsc --noEmit`.

## 2. Código en el contenido

- [x] 2.1 Añadir `pre` y `code` a `components/content/mdxComponents.tsx` (decisión 4). Verificar en el navegador, a 375 px y en escritorio, que un bloque JSON largo se desplaza dentro de su caja sin scroll horizontal de la página, y que el código en línea de `/auditoria-seo-wordpress` se ve con fondo.

## 3. Landings de sector

- [x] 3.1 Escribir `seo-para-hoteles` y `seo-for-hotels` con la estructura de la decisión 5, `translation` cruzada y `navTitle`. Verificar con `npm run build` sin errores de contenido, y en el navegador que el analizador incrustado funciona en los dos idiomas.
- [x] 3.2 Escribir `seo-para-clinicas-y-consultorios` y `seo-for-clinics`, con el JSON-LD de `MedicalClinic`. Verificar como en 3.1.
- [x] 3.3 Escribir `seo-para-restaurantes` y `seo-for-restaurants`, con el JSON-LD de `Restaurant`, `servesCuisine` y `hasMenu`. Verificar como en 3.1.
- [x] 3.4 Escribir `seo-para-tiendas-en-linea` y `seo-for-online-stores`, con el JSON-LD de `OnlineStore` y sin prometer `Product` ni `Offer`. Verificar como en 3.1.
- [x] 3.5 Revisar las 8 páginas contra el código: cada afirmación de "Qué detecta SEObab" debe corresponder a `lib/free/issues.ts` (gratis) o a `lib/geo/rules.ts` (panel). Validar cada JSON-LD de ejemplo con `JSON.parse` y comprobar que su `@type` está en `SUPPORTED_TYPES`. Verificar con un test en `lib/content` que extraiga los bloques `json` de esos MDX y compruebe las dos cosas.

## 4. Comprobación final

- [x] 4.1 Ejecutar `npx tsc --noEmit` y `npx vitest run` en `apps/web` sin errores. En el navegador, comprobar que las 8 páginas tienen hreflang recíproco, canonical propia y `og:image` con estado 200, que aparecen en `/sitemap.xml`, en `/llms.txt` y en el pie de su idioma, y que se ven bien en móvil.

## Workflow follow-up

- Al archivar `geo-schema-and-llms`, actualizar el catálogo de tipos de su spec `business-profile` o archivarlo antes que este cambio (design, riesgos).
- Más adelante: landings por plataforma, traducción de las dos landings existentes, edición en el perfil de los datos propios del sector y schema de producto.
