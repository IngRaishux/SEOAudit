# Tasks

Todas las rutas son relativas a `seoaudit/apps/web`.

## 1. Tipo de contenido `tool`

- [x] 1.1 Añadir el tipo `tool` (design, decisión 1):
  - `CONTENT_KINDS`, el directorio `content/herramientas` en `lib/content/location.ts` y las colecciones `toolIndex` y `toolBody` en `content-collections.ts`;
  - `contentPath()` y `toolsIndexPath(lang)` en `lib/content/paths.ts`;
  - el campo `tool` obligatorio solo para este tipo, validado contra `TOOL_IDS` de `lib/tools/registry.ts`;
  - `herramientas` y `tools` en `RESERVED_SEGMENTS`.

  Verificar con `npx vitest run lib/content`, con tests nuevos para la ruta, una herramienta desconocida y el slug reservado.
- [x] 1.2 Crear los 8 MDX en `content/herramientas/{es,en}`, con `draft: true` mientras no esté el texto final, el campo `tool` y `translation`:
  - `simulador-serp` / `serp-simulator`;
  - `contador-caracteres-seo` / `seo-character-counter`;
  - `generador-robots-txt` / `robots-txt-generator`;
  - `generador-llms-txt` / `llms-txt-generator`.

  Verificar con `npm run build` sin errores de contenido.

## 2. Páginas, SEO y menú

- [x] 2.1 Crear `app/herramientas/page.tsx`, `app/herramientas/[slug]/page.tsx`, `app/en/tools/page.tsx` y `app/en/tools/[slug]/page.tsx`, y `components/tools/ToolPage.tsx`, `ToolsIndex.tsx`, `ToolLinks.tsx` y `ToolCta.tsx`. Todo con daisyUI y `cupcake-blue`, con los textos `tools.*` de `ui.ts` en ES y EN, solo títulos y etiquetas (design, decisiones 2 y 11). Incluir el JSON-LD con `BreadcrumbList` y `WebApplication`. Verificar en el navegador que el orden de la página es el de la spec, que un slug inexistente da 404 y que la llamada final cambia con sesión.
- [x] 2.2 Añadir las herramientas en `lib/seo/publicSeo.ts`: entradas del sitemap y sección "Herramientas" en `buildLlmsTxt`. Añadir `herramientas` a la lista de segmentos públicos de `lib/seo/privatePaths.test.ts` (design, decisión 3). Verificar con `npx vitest run lib/seo` y con tests nuevos de sitemap y `llms.txt`, que deben incluir las herramientas publicadas y excluir los borradores.
- [x] 2.3 Cambios en el menú y el selector de idioma (design, decisión 3). Verificar con `npx vitest run lib/navigation`.
  - `publicNavItems` recibe `hasTools` y apunta `tools` al índice del idioma.
  - `languageSwitcherTarget` cubre los dos índices y las herramientas traducidas.
  - Actualizar sus tests: el escenario de "Herramientas" lleva a `/herramientas` y el selector funciona en `/herramientas/generador-robots-txt`.

## 3. Herramientas del navegador

- [x] 3.1 Añadir a `SERPPreview` la prop opcional `lang`, que tiene prioridad sobre el contexto. Crear `components/tools/SerpSimulator.tsx` con título, descripción y URL (design, decisión 4). Verificar en el navegador que `/en/tools/serp-simulator` con la cookie en español muestra la vista previa en inglés, y que el panel (`/sites/[siteId]`) sigue igual.
- [x] 3.2 Crear el contador de caracteres (design, decisión 4):
  - `SERP_PIXEL_LIMITS` en `lib/seo/serpLimits.ts`;
  - `lib/tools/serpCounter.ts`, con la medida inyectada y sus tests;
  - `components/tools/CharacterCounter.tsx`, que muestra caracteres, "≈ px" y el estado en escritorio y móvil.

  Verificar con `npx vitest run lib/tools`, y en el navegador que un title largo queda marcado.
- [x] 3.3 Crear `lib/tools/robotsTxt.ts` (`AI_BOTS`, `buildRobotsTxt`) con tests: bot bloqueado, ruta excluida, sitemap no válido y valores por defecto. Crear también `components/tools/fileActions.ts` y `components/tools/RobotsTxtGenerator.tsx` (design, decisión 5). Verificar con `npx vitest run lib/tools`, y en el navegador que copiar y descargar dan el mismo contenido que se muestra.

## 4. Generador de llms.txt

- [x] 4.1 Límites (design, decisión 8):
  - `FREE_LIMITS.llmsTxt = 2`, `FREE_LIMITS.llmsTxtPages = 10` y `llmsTxtGlobalLimit(env)` en `lib/free/config.ts`, con la variable `FREE_LLMS_TXT_DAILY_LIMIT` y sus tests;
  - el contador `llmsTxt` en `FreeUsage`;
  - `reserveLlmsTxt` y `releaseLlmsTxt` en `freeUsageRepository.ts`.

  Verificar con `npx vitest run lib/free`.
- [x] 4.2 Contacto y trabajo (design, decisiones 6 y 9):
  - `Lead.source` admite `free_llms_txt`;
  - `leadUpdate` recibe `source` y escribe `lastLlmsTxtAt` en el generador, y el reporte sigue igual;
  - `FreeJob` gana `tool` y `llmsTxt`;
  - la cookie `FREE_LLMS_SESSION_COOKIE` y una guarda que la use.

  Verificar con `npx vitest run lib/free`, y que el reporte gratuito sigue guardando el contacto como antes.
- [x] 4.3 Crear `lib/free/llmsTxtTool.ts` (design, decisión 7): `generateLlmsTxt(pages, model)`, con validación zod y descarte de URLs no rastreadas, y `buildFallbackLlmsTxt(pages)`. Los tests usan un modelo falso para tres casos: respuesta válida, respuesta con una URL inventada (se descarta) y error del modelo (devuelve el respaldo). Verificar con `npx vitest run lib/free`.
- [x] 4.4 Crear `app/api/free/llms-txt/route.ts` y `app/api/free/llms-txt/[jobId]/route.ts` con `runLlmsTxtJob`, siguiendo el orden de comprobaciones y las devoluciones de cupo de la decisión 6. Verificar en local con `curl` y Turnstile de prueba:
  - correo no válido da 400;
  - el tercer intento del día da 429 con `resetsAt`;
  - si el rastreo falla, no se descuenta el cupo del generador;
  - otro navegador recibe 403;
  - con `FREE_TOOLS_ENABLED=false` la API da 404.
- [x] 4.5 Crear `components/tools/LlmsTxtGenerator.tsx`:
  - campos de URL y correo, la casilla de consejos sin marcar con el enlace a privacidad, y Turnstile;
  - progreso del rastreo y resultado completo con "Copiar" y "Descargar";
  - el aviso de respaldo y el de límite;
  - sin formulario si las herramientas gratuitas están apagadas.

  Verificar en el navegador en ES y EN con un sitio real, y que el contacto queda en `leads` con `source: 'free_llms_txt'`.

## 5. Analítica y privacidad

- [x] 5.1 Cambios de analítica (design, decisión 10). Verificar con `npx vitest run lib/analytics`, y en la consola con `gtag` de depuración que los eventos no llevan URL, texto escrito ni correo.
  - Ampliar `FreeTool` con `llms_txt`.
  - Añadir `free_tool_used` y `llms_txt_generated` a `gtag.ts`.
  - Crear `useFirstUse` y conectarlo en las tres herramientas del navegador.
  - Enviar el evento de límite y el de llms.txt generado desde el generador.
- [x] 5.2 Añadir a la política de privacidad en ES y EN "usar una herramienta gratuita" y "generar un llms.txt" a las acciones medidas, aclarar que lo escrito en las herramientas no se envía, y mencionar el correo que se pide en el generador de llms.txt y su caducidad. Verificar leyendo `/politica-de-privacidad` y `/en/privacy-policy`.

## 6. Contenido y comprobación final

- [x] 6.1 Redactar los 8 textos MDX: entre 600 y 1,000 palabras cada uno, con "Qué es", "Por qué importa", "Cómo usarla" y "Preguntas frecuentes", y enlaces internos a las otras herramientas y a la auditoría. Quitar `draft: true` cuando estén revisados. Verificar que `npm run build` incluye las 8 páginas y que el sitemap las lista.
- [x] 6.2 Ejecutar `npx tsc --noEmit` y `npx vitest run` en `apps/web` sin errores. Recorrer en el navegador las 10 páginas (2 índices y 8 herramientas), con y sin sesión: menú, selector ES/EN, hreflang en el HTML, `og:image` con estado 200 y las cuatro herramientas funcionando.

## Workflow follow-up

- Después de desplegar, pedir la indexación de `/herramientas` y `/en/tools` en Search Console y vigilar las sesiones orgánicas en `/herramientas/*` y los clics hacia la auditoría (KPI de la propuesta).
- Más adelante: verificador de meta tags, validador de JSON-LD, generador de schema y enviar el llms.txt por correo.
