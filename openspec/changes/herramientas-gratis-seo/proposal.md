# Proposal

## Why

Las funciones de SEObab solo se descubren desde la home. Las búsquedas de herramientas concretas ("generador llms.txt", "simulador serp", "robots.txt gptbot") son tráfico que hoy no captamos. Además, el generador de llms.txt en español apenas tiene competencia y conecta con el diferenciador GEO.

## What Changes

- **Sección de herramientas.** Índice en `/herramientas` (ES) y `/en/tools` (EN). Cada herramienta tiene su página: arriba la herramienta, debajo un texto largo en MDX (qué es, por qué importa, cómo usarla, preguntas frecuentes), enlaces a las demás herramientas y el CTA a la auditoría completa.
- **Cuatro herramientas en esta tanda:**
  - **Simulador SERP** (`/herramientas/simulador-serp`, `/en/tools/serp-simulator`): vista previa en Google, escritorio y móvil, con el componente SERP que ya existe. Solo navegador.
  - **Contador de caracteres SEO** (`/herramientas/contador-caracteres-seo`, `/en/tools/seo-character-counter`): longitud del title y la description en caracteres y en píxeles. Solo navegador.
  - **Generador de robots.txt** (`/herramientas/generador-robots-txt`, `/en/tools/robots-txt-generator`): reglas para los bots de IA (permitir o bloquear cada uno), rutas excluidas y sitemap; copiar y descargar. Solo navegador.
  - **Generador de llms.txt con IA** (`/herramientas/generador-llms-txt`, `/en/tools/llms-txt-generator`): a partir de una URL rastrea unas pocas páginas y Gemini redacta el resumen y las descripciones. Pide correo (se guarda como contacto, con consentimiento de marketing opcional), verificación anti-bots y tiene límite diario por visitante y global.
- **Menú.** "Herramientas" deja de apuntar a `#free-tools` de la landing y lleva al índice del idioma.
- **SEO.** Las páginas entran en el sitemap y en el `llms.txt` del sitio, con hreflang recíproco y selector ES/EN.
- **Analítica.** Eventos de uso de cada herramienta y de llms.txt generado, sin URL ni correo; la política de privacidad los enumera.

Fuera de este cambio:
- **Verificador de meta tags, validador de JSON-LD y generador de schema** (las otras tres de la propuesta).
- **Enviar el llms.txt por correo.** Se muestra en la página; el correo solo se guarda como contacto.
- **FAQPage en el JSON-LD** de las herramientas: las preguntas frecuentes van en el texto MDX.

## Capabilities

### New Capabilities
- `seo-tools-pages`: el índice y las páginas de herramientas en los dos idiomas, sus rutas, su contenido MDX, los enlaces entre herramientas, el CTA y su presencia en sitemap, `llms.txt` y hreflang.
- `serp-snippet-tools`: el simulador SERP y el contador de caracteres SEO.
- `robots-txt-generator`: el generador de robots.txt con reglas para bots de IA.
- `llms-txt-generator`: el generador de llms.txt con IA, con su captura de correo y sus límites.

### Modified Capabilities
- `public-navigation`: "Herramientas" apunta al índice de herramientas del idioma.
- `landing-i18n-routing`: el selector ES/EN también aparece en el índice y en las páginas de herramientas.
- `funnel-analytics`: nueva herramienta `llms_txt` en el evento de límite alcanzado, eventos de uso de herramientas y de llms.txt generado, y la lista de la política de privacidad.

## Impact

- **Contenido**: nuevo tipo `tool` en `content-collections.ts`, `lib/content/schema.ts`, `lib/content/location.ts` y `lib/content/paths.ts`; 8 archivos MDX en `content/herramientas/{es,en}`; `herramientas` y `tools` pasan a segmentos reservados.
- **Rutas nuevas**: `app/herramientas/page.tsx`, `app/herramientas/[slug]/page.tsx`, `app/en/tools/page.tsx`, `app/en/tools/[slug]/page.tsx`, `app/api/free/llms-txt/route.ts` y `app/api/free/llms-txt/[jobId]/route.ts`.
- **Componentes nuevos** en `components/tools/`; `SERPPreview` recibe el idioma por prop.
- **Servidor**: `lib/free/config.ts` (límites), `lib/repositories/freeUsageRepository.ts`, `lib/models/FreeJob.ts`, `lib/free/lead.ts` (origen del contacto) y un módulo nuevo `lib/free/llmsTxtTool.ts` con el prompt.
- **SEO y menú**: `lib/seo/publicSeo.ts`, `lib/navigation/publicNav.ts`, el selector de idioma del `Header`.
- **i18n y legal**: `lib/i18n/ui.ts` y la política de privacidad (ES y EN).
- **Coste**: cada llms.txt generado gasta una llamada a Gemini y páginas del cupo de rastreo; acotado por los límites.
- Sin migraciones de datos ni variables de entorno obligatorias nuevas.
