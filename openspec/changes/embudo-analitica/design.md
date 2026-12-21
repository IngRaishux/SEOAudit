# Design

## Context

La analítica ya está montada (ver proposal.md, Why):

- `lib/analytics/gtag.ts` concentra todo. `trackEvent` ya cumple los límites comunes de la spec:
  - no envía nada sin el consentimiento (`measurementId` nulo);
  - añade `page_location` y `page_referrer` limpios;
  - deja terminar el envío aunque el visitante navegue a la app.
- El catálogo de eventos es el tipo `AnalyticsEvents`: el compilador impide enviar un evento o un parámetro que no esté declarado.
- `FreeAnalyzer.tsx` lleva el ciclo del análisis:
  - `startCrawl` hace el POST y emite `free_analysis_start` con `source`;
  - un efecto sondea `/api/free/crawl/:jobId` hasta que el estado es `completed` o `failed`;
  - `suggest` pide las sugerencias;
  - los errores terminan en `setFormError(code)` desde varios puntos.
- `RegisterForm.tsx` valida en el cliente, emite `sign_up` cuando el alta responde bien y llama a `signIn('google')` para el alta con Google. Esa llamada sale de la página.
- vitest solo recoge `lib/**/*.test.ts` y `app/**/*.test.ts`: la lógica que se quiera probar debe vivir en `lib/`.

## Goals / Non-Goals

**Goals:**
- Que cada evento nuevo se dispare exactamente en el punto que define la spec `funnel-analytics`, sin duplicados.
- Que las reglas para decidir qué se reporta estén en funciones puras con test, no repartidas por el componente.

**Non-Goals:**
- Cambiar `free_analysis_start` o `sign_up`, o cómo se cargan GA y el consentimiento.
- Un evento propio para los clics en los botones de llamada a la acción: el `page_view` de `/register`, con su referencia limpia, ya dice de dónde llega el visitante.
- Medir errores de las sugerencias distintos del cupo.

## Decisions

### 1. Nombres y parámetros de los eventos
Se añaden a `AnalyticsEvents`:

| Evento | Parámetros |
|---|---|
| `free_analysis_complete` | `{ source: AnalyzeSource; page_count: number }` |
| `free_analysis_error` | `{ code: ReportableAnalysisError }` |
| `free_limit_reached` | `{ tool: 'crawl' \| 'suggestions' }` |
| `free_suggestion_generated` | `{}` |
| `sign_up_start` | `{ method: 'email' \| 'google' }` |

Se sigue la convención actual: inglés y `snake_case`.
- Alternativa descartada: los nombres en español de la propuesta (`analisis_completado`). Habría dos convenciones en la misma propiedad, y los eventos actuales ya tienen historial.
- `ReportableAnalysisError` es `Exclude<FreeErrorCode, 'INVALID_URL' | 'DISABLED' | 'QUOTA_EXCEEDED'>`, así que el tipo impide enviar un código excluido.

### 2. Reglas en `lib/analytics/funnel.ts`
- `reportableAnalysisError(code: FreeErrorCode): ReportableAnalysisError | null` devuelve `null` para los tres códigos excluidos.
- `createLimitTracker()` devuelve una función `(tool) => boolean`: `true` la primera vez para cada herramienta y `false` después. `FreeAnalyzer.tsx` crea una sola instancia a nivel de módulo, de modo que vive mientras la página esté cargada: navegar dentro del sitio y volver no la reinicia.
  - Alternativa descartada: crearla con `useRef`. Viviría lo que dure el componente montado, y al volver a la landing sin recargar el aviso de límite se repetiría.
  - En el servidor también se evalúa el módulo, pero la instancia solo se usa desde manejadores y efectos, que no corren ahí: no se comparte entre visitantes.
- Ambas se prueban en `funnel.test.ts`.

### 3. Un solo punto de fallo en `FreeAnalyzer`
Se añade `failAnalysis(code)`:
- si el código es `QUOTA_EXCEEDED`, envía el límite de `crawl` (una vez);
- si no, envía `free_analysis_error` cuando el código es reportable;
- en ambos casos, después, `setFormError(code)`.

La sustituye en los puntos donde hoy se llama `setFormError` con un código de fallo del análisis: la respuesta con error del POST, el `catch` del POST, el sondeo sin respuesta válida y el estado `failed`. También en el bloqueo en el cliente por `crawlLeft === 0`. El aviso `DISABLED` de la carga del cupo sigue llamando a `setFormError` directamente.
- Alternativa descartada: un `useEffect` que observe `formError`. React agrupa los `setFormError(null)` y `setFormError(code)` de un mismo manejador, así que dos fallos seguidos con el mismo código no volverían a disparar el efecto.

### 4. Origen y unicidad del análisis completado
El sondeo no conoce el origen, porque `source` llega a `startCrawl`. Se guarda en un `sourceRef` junto al `jobId` cuando el POST responde bien. En el estado `completed`, el sondeo envía `free_analysis_complete` con `sourceRef.current` y `data.pages?.length ?? 0`, y luego pone la fase en `done`. Así el efecto deja de sondear y el evento no se repite.
- Alternativa descartada: guardar el origen en el estado. Volvería a ejecutar el efecto de sondeo sin necesidad.

### 5. Sugerencias
Hoy los botones de generar se desactivan con `suggestionsLeft === 0`, así que el intento sin cupo nunca llegaría a medirse. Pasan a funcionar como el análisis:
- los botones siguen activos con el cupo agotado y conservan la indicación de cupo agotado;
- `suggest` comprueba `suggestionsLeft === 0` antes del `fetch`: envía el límite de `suggestions` y deja la sugerencia de esa página en error `QUOTA_EXCEEDED`, cuyo mensaje dice cuándo se renueva el cupo e invita a crear una cuenta. No se llama al servidor;
- el aviso de `QUOTA_EXCEEDED` en el panel usa el estilo de advertencia, igual que en el análisis.

Con la respuesta del servidor:
- si trae `suggestion`, envía `free_suggestion_generated`;
- si trae el código `QUOTA_EXCEEDED` (el cupo cambió en otra pestaña), envía el límite de `suggestions` con el mismo tracker;
- otros errores no envían nada (ver Non-Goals).

Alternativa descartada: enviar el límite cuando una respuesta deja el cupo en 0. Mediría quién lo agota, no quién intenta usarlo sin cupo, que es lo que define la spec.

### 6. Inicio de registro
En `handleSubmit`, `sign_up_start` con `email` se envía después de la validación del cliente y antes del `fetch` a `/api/register`. En `handleGoogleSignUp`, `sign_up_start` con `google` se envía antes de `signIn('google')`.

Solo en `RegisterForm`. Quien entra con Google desde `/login` y resulta ser nuevo ya cuenta como `sign_up` gracias a la cookie `signup_method`, pero no tiene inicio. Es aceptable: no empezó registrándose.

### 7. Política de privacidad
En `politica-de-privacidad.mdx` y `privacy-policy.mdx`, el párrafo "Si aceptas las cookies de medición" (o "If you accept measurement cookies") cambia "dos acciones" por la lista de la spec. Se conserva la frase de que no se envían el nombre, el correo ni el sitio analizado. No hacen falta cookies nuevas.

## Risks / Trade-offs

- [`sign_up_start` con Google se pierde al salir de la página] → gtag.js de GA4 envía con `sendBeacon` o `fetch` con `keepalive`, así que el envío suele sobrevivir. No se retrasa la redirección esperando `event_callback`: retrasar el alta cuesta más que perder algún inicio.
- [`page_count` como dimensión de texto en GA4] → se registra como métrica personalizada, no como dimensión (ver Migration Plan).
- [Bloqueadores de anuncios] → con gtag.js bloqueado no llega ningún evento. El embudo mide tendencias, no totales exactos. Ya pasaba antes.
- [Un worktree futuro añade eventos con otra forma] → el tipo `AnalyticsEvents` es el único catálogo. `03-leads-upsell` debe añadir ahí su evento de reporte por correo.

## Migration Plan

1. Desplegar como siempre. No hay datos ni banderas, y se revierte con el commit.
2. Configuración manual en la propiedad de GA4, después del despliegue:
   - dimensiones personalizadas de evento: `source`, `code`, `tool` y `method`;
   - métrica personalizada de evento: `page_count`;
   - eventos clave: `free_analysis_complete` y `sign_up`;
   - exploración de embudo: `page_view` en `/` o `/en` → `free_analysis_start` → `free_analysis_complete` → `sign_up_start` → `sign_up`, desglosado por `source`.
