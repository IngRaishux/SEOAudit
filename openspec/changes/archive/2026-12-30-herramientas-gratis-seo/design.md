# Design

## Context

- **Contenido MDX.** Ya existe la infraestructura de `contenido-mx-fase1`: `content-collections.ts` indexa los tipos `page` (`/<slug>`, `/en/<slug>`) y `post` (`/blog/<slug>`). `lib/content/paths.ts` arma las rutas y `lib/seo/publicSeo.ts` genera el sitemap, el `llms.txt` y el hreflang a partir de `publishedContent()`. Los slugs reservados están en `lib/content/validate.ts` (`RESERVED_SEGMENTS`).
- **Rutas.** `/herramientas/<slug>` tiene dos segmentos, así que no choca con el catch-all `app/[slug]`, que solo tiene uno.
- **Análisis gratuito.** `POST /api/free/crawl` valida la URL (`validatePublicUrl`), verifica Turnstile, reserva páginas del cupo diario (`reserveCrawl`, 20 por visitante) y crea un `FreeJob` en Mongo con TTL de una hora. `runFreeCrawl` rastrea en `after()`. Solo quien lanzó el trabajo puede consultarlo: cookie firmada `FREE_SESSION_COOKIE` con el `jobId` y la misma IP (`freeJobAccess`). El `FreeJob` guarda título, descripción y URL de cada página, sin el HTML.
- **llms.txt e IA.** `renderLlmsTxt()` (`lib/geo/llmsTxt.ts`) escribe el formato, y `buildGeoPreview()` ya arma un llms.txt sin IA con las páginas del análisis gratis. `geminiJsonModel()` (`lib/geo/ai.ts`) devuelve JSON con respaldo entre modelos.
- **Contactos.** `upsertLead` + `leadUpdate` (`lib/free/lead.ts`) guardan correo, dominio, idioma y consentimiento, con caducidad de 30 días sin consentimiento. `Lead.source` hoy solo admite `free_report`.
- **SERP.** `components/SERPPreview.tsx` es cliente y toma el idioma de `useCurrentLanguage()` (contexto alimentado por la cookie). `SERP_LIMITS` está en caracteres.
- **Menú y selector.** `publicNavItems()` apunta "Herramientas" a `#free-tools`. `languageSwitcherTarget(pathname)` decide en qué rutas aparece el selector ES/EN.

## Goals / Non-Goals

**Goals:**
- Cuatro páginas de herramienta y un índice por idioma, con su texto en MDX y dentro del sitemap, el `llms.txt` y el hreflang.
- Tres herramientas que corren solo en el navegador y un generador de llms.txt con IA, con correo obligatorio y límites.
- Reutilizar el rastreo, los cupos, Turnstile, los contactos y el render de llms.txt que ya existen.

**Non-Goals:**
- Verificador de meta tags, validador de JSON-LD y generador de schema.
- Enviar el llms.txt por correo o guardarlo más de una hora.
- `FAQPage` en el JSON-LD de las herramientas.
- Cambiar la sección `#free-tools` de la landing: sigue igual, solo deja de ser el destino del menú.

## Decisions

### 1. Tipo de contenido `tool`
Se añade `tool` a `CONTENT_KINDS`, con directorio `content/herramientas/{es,en}`.
- `contentPath()` da `/herramientas/<slug>` en español y `/en/tools/<slug>` en inglés.
- El frontmatter de `tool` exige `tool: 'serp-simulator' | 'character-counter' | 'robots-txt' | 'llms-txt'` (`TOOL_IDS` en `lib/tools/registry.ts`). El campo `translation` funciona igual que en las páginas, y de ahí salen el hreflang y el selector de idioma.
- `herramientas` y `tools` entran en `RESERVED_SEGMENTS`.

Alternativa descartada: páginas TSX con el texto en `ui.ts`. Así se perdían el sitemap, el hreflang y la validación del contenido, y los textos largos no caben bien en el diccionario.

### 2. Rutas e índice
- `app/herramientas/page.tsx` y `app/en/tools/page.tsx` muestran el índice: un título y una tarjeta por herramienta publicada, con su `title` y su `navTitle`. No llevan descripciones de interfaz.
- `app/herramientas/[slug]/page.tsx` y `app/en/tools/[slug]/page.tsx` usan `dynamicParams = false` y `generateStaticParams` con las herramientas publicadas.
- `generateMetadata` reutiliza `contentMetadataFor`, que da title, description, canonical, hreflang y `og:image` de la landing del idioma.
- `components/tools/ToolPage.tsx` arma la página: `h1`, `ToolWidget` según `entry.tool`, el MDX con `mdxComponents`, `ToolLinks` (las demás herramientas del idioma) y `ToolCta`. `ToolCta` lleva a `landingPath(lang)#hero-analyzer` o, con sesión, al panel.
- El JSON-LD lleva el grafo común más un `BreadcrumbList` (Inicio → Herramientas → herramienta) y un nodo `WebApplication` con `applicationCategory: "SEOTool"`, `isAccessibleForFree: true` y sin `offers`.

### 3. Sitemap, llms.txt y menú
- `sitemapEntries` añade los dos índices cuando hay al menos una herramienta publicada en ese idioma, y las páginas de tipo `tool` con prioridad 0.8.
- `buildLlmsTxt` añade una sección "Herramientas".
- `publicNavItems(lang, { hasPosts, hasTools })` apunta `tools` a `toolsIndexPath(lang)` y lo oculta sin herramientas publicadas.
- `languageSwitcherTarget` reconoce `/herramientas`, `/en/tools` y cada herramienta con traducción, usando `translationOf`.

### 4. SERP y contador, solo en el navegador
- `SERPPreview` acepta una prop opcional `lang`, que tiene prioridad sobre `useCurrentLanguage()`. El panel no cambia.
- `SerpSimulator` tiene tres campos (título, descripción, URL) y muestra la vista previa de escritorio y móvil.
- `CharacterCounter` mide el ancho con `CanvasRenderingContext2D.measureText`: title en `20px Arial` y description en `14px Arial`. Los límites en píxeles van en `lib/seo/serpLimits.ts` como `SERP_PIXEL_LIMITS` (title 580 px; description 920 px en escritorio y 680 px en móvil), junto a los de caracteres.
- La lógica pura (`measureStatus`, `pixelStatus`) va en `lib/tools/serpCounter.ts`, con tests. En jsdom el canvas no existe, así que la medida se inyecta como función.

### 5. Generador de robots.txt
- `lib/tools/robotsTxt.ts` exporta `AI_BOTS`, la lista de la spec con su empresa, y `buildRobotsTxt({ blocked, disallow, sitemap })`, una función pura con tests.
- Primero va un grupo `User-agent: *` con los `Disallow` de las rutas excluidas (o `Allow: /` si no hay ninguna). Después, un grupo por cada bot bloqueado con `Disallow: /`, y la línea `Sitemap` al final.
- `RobotsTxtGenerator` valida las rutas (empiezan por `/`, sin espacios) y el sitemap (URL `http(s)` absoluta). Copia con `navigator.clipboard` y descarga con un `Blob`. Esas dos acciones van en `components/tools/fileActions.ts`, que también usa el generador de llms.txt.

### 6. Generador de llms.txt: flujo
1. `POST /api/free/llms-txt` recibe `{ url, email, lang, marketingConsent, turnstileToken }`. El orden de las comprobaciones va de la más barata a la más cara:
   - `freeToolsEnabled()`;
   - formato del correo (`isValidEmail`);
   - `validatePublicUrl`;
   - Turnstile;
   - `reserveLlmsTxt(visitor, day)` y `reserveLlmsTxt('global', day, LLMS_TXT_GLOBAL_LIMIT)`;
   - `reserveCrawl(visitor, day, 10)`.

   Si falla una reserva, se devuelven las anteriores. Después hace `upsertLead({ …, source: 'free_llms_txt' })`, crea un `FreeJob` con `tool: 'llms-txt'`, firma la cookie propia `FREE_LLMS_SESSION_COOKIE` (para no pisar la del analizador) y lanza `after(() => runLlmsTxtJob(...))`.
2. `runLlmsTxtJob` llama a `runFreeCrawl` con `reserved ≤ 10`, que ya devuelve al cupo las páginas no usadas. Con resultado, llama a `generateLlmsTxt(pages, model)` (`lib/free/llmsTxtTool.ts`) y guarda `job.llmsTxt = { content, mode: 'ai' | 'fallback' }`.
   - Si el rastreo falla, el trabajo termina en error y se llama a `releaseLlmsTxt` para el visitante y para el global.
   - Si ninguna página se pudo rastrear (todas sin código HTTP, p. ej. con Crawl4AI caído), `crawlFreeJob` lo trata como rastreo fallido y devuelve también las páginas del cupo. Vale igual para el analizador. Si solo fallan algunas, se conservan: su URL es del sitemap, y quitar la portada cambiaría el título del archivo.
   - Si la función se corta (`maxDuration` o fallo de la instancia), `getFreeJob` da el trabajo por fallido a los 6 minutos y devuelve el uso, al día de la reserva. Se hace al consultarlo: si el visitante cierra la página antes, el uso no se devuelve.
   - Toda devolución de un trabajo pasa por `releaseLlmsTxtJob`, que marca `llmsTxtReleasedAt` con una actualización condicional. Solo quien la gana devuelve el uso, así que varios sondeos a la vez no lo devuelven dos veces.
3. `GET /api/free/llms-txt/[jobId]` usa la misma guarda, pero con la cookie propia. Devuelve el progreso, y al final `{ content, mode }`.

Por qué se reutiliza `FreeJob` en lugar de un modelo nuevo: ya tiene el TTL, el progreso y la guarda por visitante. Solo necesita los campos `tool`, `llmsTxt` y `llmsTxtReleasedAt`.

### 7. Prompt y respaldo
- `generateLlmsTxt` envía a Gemini solo la URL, el título y la descripción de cada página (como mucho 10) y el `htmlLang` de la portada.
- Pide un JSON `{ title, summary, sections: [{ title, links: [{ url, description }] }] }` en el idioma del sitio.
- La respuesta se valida con zod. Se descarta cualquier enlace cuya URL no esté entre las rastreadas, para que la IA no invente URLs, y se pasa por `renderLlmsTxt`.
- Si hay error, timeout o JSON no válido, se usa `buildFallbackLlmsTxt(pages)`: la misma lógica que `buildGeoPreview`, pero sin recortar. Se marca `mode: 'fallback'` y se llama a `releaseLlmsTxtJob`.

### 8. Límites
- `FREE_LIMITS` gana `llmsTxt: 2` y `llmsTxtPages: 10`. `LLMS_TXT_GLOBAL_LIMIT` vale 100, se puede cambiar con la variable opcional `FREE_LLMS_TXT_DAILY_LIMIT` y se ignora si no es un entero positivo.
- `FreeUsage` gana el contador `llmsTxt`. El global usa el visitante fijo `'global'`, con el mismo compare-and-swap que las demás reservas.
- La respuesta 429 incluye `resetsAt`, como el resto del modo gratuito.

### 9. Contacto
- `Lead.source` pasa a admitir `free_report | free_llms_txt`.
- `leadUpdate` recibe `source` y lo escribe como el último origen. El reporte sigue escribiendo `lastReportAt`, y el generador escribe `lastLlmsTxtAt`. Los documentos existentes no cambian.
- El consentimiento y la caducidad conservan su lógica: una vez dado el consentimiento, no se pierde.
- La casilla de consentimiento reutiliza el texto y el enlace a privacidad del reporte (`freeReport.consent`).

### 10. Analítica
- `gtag.ts` amplía `FreeTool` con `'llms_txt'`.
- Se añaden dos eventos:
  - `free_tool_used` con `{ tool: 'serp_simulator' | 'character_counter' | 'robots_txt' }`, una vez por carga, con un hook `useFirstUse`;
  - `llms_txt_generated` con `{ mode, marketing_consent }`.
- La política de privacidad (MDX `politica-de-privacidad` y `privacy-policy`) añade las dos acciones a la lista.

### 11. Textos
- En `ui.ts` (`tools.*`) van solo títulos, etiquetas, botones, errores y avisos: índice, nombres de las herramientas, campos, "Copiar", "Descargar", "Generar", el aviso de respaldo y el de límite, y la llamada final. Sin descripciones de apoyo.
- El texto largo vive en el MDX: unas 600 a 1,000 palabras por herramienta y por idioma, con "Qué es", "Por qué importa", "Cómo usarla" y "Preguntas frecuentes".

## Risks / Trade-offs

- **Coste de IA y abuso** → Correo obligatorio, Turnstile, 2 al día por visitante, 100 al día global, como mucho 10 páginas y solo títulos y descripciones en el prompt. El global se puede bajar sin desplegar código, con una variable de entorno y un redeploy.
- **Correos falsos para saltar el límite** → El límite es por IP, no por correo, así que cambiar de correo no da más usos. El contacto no se verifica; queda como mejora futura (enviar el archivo por correo).
- **El generador gasta cupo del analizador** → Es intencional: el rastreo es el mismo recurso. El aviso de límite dice cuándo se renueva.
- **Medir píxeles en el navegador depende de las fuentes instaladas** → Arial está en casi todos los sistemas, y el resultado se presenta como aproximado ("≈ px").
- **Ocho textos largos** → Son la parte más lenta del cambio. Se puede publicar herramienta por herramienta con `draft: true` en producción, porque el índice, el menú y el sitemap solo muestran lo publicado.
- **Archivar** → `public-navigation`, `landing-i18n-routing` y `funnel-analytics` son specs principales; los MODIFIED copian el bloque entero.

## Migration Plan

Despliegue normal. No hay migración de datos: los documentos `FreeUsage` y `Lead` nuevos ya incluyen los campos, y los existentes caducan solos o leen los campos nuevos con su valor por defecto. Para revertir basta con revertir el commit; `FREE_TOOLS_ENABLED=false` apaga el generador sin desplegar.
