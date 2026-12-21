# Tasks

## 1. Catálogo y reglas de los eventos

- [x] 1.1 Añadir a `AnalyticsEvents` (`lib/analytics/gtag.ts`) estos eventos con sus parámetros (design, decisión 1): `free_analysis_complete`, `free_analysis_error`, `free_limit_reached`, `free_suggestion_generated` y `sign_up_start`. Definir `ReportableAnalysisError`. Verificar con `npx tsc --noEmit`.
- [x] 1.2 Crear `lib/analytics/funnel.ts` con `reportableAnalysisError` y `createLimitTracker`, y su `funnel.test.ts`. El test cubre: `INVALID_URL`, `DISABLED` y `QUOTA_EXCEEDED` devuelven `null`; `NO_SITEMAP` se conserva; el tracker devuelve `true` una sola vez por herramienta y es independiente entre trackers. Verificar con `npx vitest run lib/analytics/funnel.test.ts`.

## 2. Eventos del analizador gratuito

- [x] 2.1 En `FreeAnalyzer.tsx`, crear `failAnalysis(code)` (design, decisión 3) y usarlo en estos puntos: la respuesta con error del POST (salvo `INVALID_URL`, que sigue como error del campo), el `catch` del POST, el sondeo sin respuesta válida, el estado `failed` y el bloqueo por `crawlLeft === 0`. Verificar con `npx tsc --noEmit` y con `grep -n "setFormError(" components/landing/FreeAnalyzer.tsx`, que solo debe mostrar el `DISABLED` del cupo, el reinicio a `null` y `failAnalysis`.
- [x] 2.2 Guardar el origen en `sourceRef` al aceptar el POST, y enviar `free_analysis_complete` con `source` y `page_count` en el estado `completed` del sondeo (design, decisión 4). Verificar en el navegador con la extensión GA Debugger o en DebugView: un análisis lanzado desde el hero envía un solo `free_analysis_complete` con `source=hero` y el número de páginas, y ningún parámetro lleva la URL analizada.
- [x] 2.3 En `suggest`, enviar `free_suggestion_generated` al recibir la sugerencia y el límite de `suggestions` ante `QUOTA_EXCEEDED`, con el mismo tracker (design, decisión 5). Verificar en DebugView: una sugerencia correcta envía un evento sin la URL de la página, y un error de IA no envía nada.
- [x] 2.4 Dejar activos los botones de generar sugerencias con el cupo agotado, conservando su indicación de cupo agotado. En `suggest`, con `suggestionsLeft === 0`, enviar el límite de `suggestions` y mostrar el aviso `QUOTA_EXCEEDED` (estilo de advertencia) sin llamar al servidor (design, decisión 5; spec `free-tools`). Verificar con `npx tsc --noEmit` y en DebugView: con el cupo de sugerencias agotado, el primer clic envía `free_limit_reached` con `tool=suggestions` y muestra la fecha de renovación, y el segundo no envía nada ni hace petición a `/api/free/suggestions`.
- [x] 2.5 Crear la instancia de `createLimitTracker` a nivel de módulo en `FreeAnalyzer.tsx`, en lugar de con `useRef` (design, decisión 2). Verificar con `npx tsc --noEmit` y en DebugView: llegar al límite de análisis, ir a `/register` desde un enlace y volver con el menú sin recargar; el nuevo intento no envía otro `free_limit_reached`.
- [x] 2.6 Verificar en DebugView los casos de fallo y límite:
  - con el cupo de análisis agotado, el primer intento envía `free_limit_reached` con `tool=crawl` y el segundo no envía nada;
  - un sitio sin sitemap envía `free_analysis_error` con `code=NO_SITEMAP`;
  - una URL mal escrita no envía nada.

## 3. Inicio de registro

- [x] 3.1 En `RegisterForm.tsx`, enviar `sign_up_start` con `method: 'email'` después de la validación del cliente y antes del `fetch`, y con `method: 'google'` antes de `signIn('google')` (design, decisión 6). Verificar en DebugView:
  - el formulario con un campo inválido no envía nada;
  - el formulario válido envía `sign_up_start` y, si el alta termina, `sign_up`;
  - el botón de Google envía `sign_up_start` con `method=google`.

## 4. Política de privacidad

- [x] 4.1 Actualizar el apartado de medición en `content/paginas/es/politica-de-privacidad.mdx` y `content/paginas/en/privacy-policy.mdx`, con la lista de acciones de la spec `funnel-analytics` y conservando la frase sobre los datos que no se envían. Verificar abriendo `/politica-de-privacidad` y su versión en inglés, y con `npx vitest run lib/seo` (los tests de rutas públicas siguen pasando).

## 5. Comprobación final

- [x] 5.1 Ejecutar `npx tsc --noEmit`, `npx vitest run` y el lint del proyecto en `seoaudit/apps/web`, y verificar que pasan sin errores nuevos.
- [x] 5.2 Con la analítica rechazada en el aviso de cookies, repetir un análisis completo, una sugerencia y un registro. Verificar en la pestaña Red que no sale ninguna petición a `google-analytics.com` ni a `googletagmanager.com`.

## Workflow follow-up

- Después del despliegue, hacer la configuración manual de GA4 descrita en design.md (Migration Plan): dimensiones, métrica, eventos clave y exploración del embudo.
- Avisar a `03-leads-upsell` de que su evento de reporte por correo se añade al catálogo `AnalyticsEvents` y a la lista de la política de privacidad.
- Archivar `embudo-analitica` en la rama principal después de integrarlo.
