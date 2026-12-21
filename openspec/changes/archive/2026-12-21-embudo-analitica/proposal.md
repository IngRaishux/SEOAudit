# Proposal

## Why

GA4 ya se carga con consentimiento, pero solo recibe dos acciones: `free_analysis_start` (con su origen) y `sign_up`. Entre esos dos eventos no se sabe nada. No se sabe si el análisis termina o falla, si el visitante se topa con el cupo diario, si usa las sugerencias con IA ni si empieza a registrarse y lo abandona. Sin esos pasos no se puede ver dónde se pierden los visitantes, que es el problema que señala el punto 5 de la propuesta de rediseño.

## What Changes

- Nuevos eventos en el analizador gratuito:
  - análisis completado, con el origen y el número de páginas;
  - análisis fallido, con el código de error;
  - límite diario alcanzado, por herramienta (rastreo o sugerencias);
  - sugerencia con IA generada.
- Con el cupo de sugerencias agotado, el botón de generar sigue activo: al pulsarlo se muestra el aviso de cupo agotado sin llamar al servidor y se mide el límite. Hoy el botón se desactiva y el intento nunca llega a medirse.
- Nuevo evento de inicio de registro (`sign_up_start`), por método (correo o Google), para separar quién empieza el alta de quién la termina (`sign_up`, que ya existe).
- Los nombres siguen la convención de los eventos actuales (inglés, `snake_case`) y el catálogo vive en el tipo `AnalyticsEvents` de `lib/analytics/gtag.ts`.
- Ningún evento lleva la URL analizada, el nombre, el correo ni otro dato personal. Todos siguen sujetos al consentimiento y a las reglas actuales: solo se miden las páginas públicas, con la URL limpia.
- La política de privacidad (ES y EN) hoy dice que se miden "dos acciones". Se actualiza para describir las acciones nuevas.
- Se documentan los pasos manuales en GA4: dimensiones personalizadas, eventos clave y exploración del embudo.

Fuera de alcance:
- Microsoft Clarity, Vercel Speed Insights, PostHog y la verificación en Search Console y Bing.
- `@next/third-parties`: la integración propia de `gtag.ts` ya resuelve el consentimiento y la limpieza de URLs.
- Eventos que dependen de partes que no existen o que hace otro worktree: precios, planes, `purchase`, WhatsApp y el envío del reporte por correo (`03-leads-upsell` añadirá su evento a este catálogo).
- Medir dentro de la app privada, como la generación de `llms.txt`. Sigue sin medirse por diseño.

## Capabilities

### New Capabilities
- `funnel-analytics`: qué acciones del embudo público se envían a la analítica, con qué parámetros y bajo qué límites (consentimiento, sin datos personales, solo páginas públicas). También cómo lo explica la política de privacidad.

### Modified Capabilities
- `free-tools`: en el requisito "Sugerencias con IA gratuitas", con el cupo agotado el botón de generar sigue activo y al pulsarlo muestra cuándo se renueva el cupo. El requisito "Origen del análisis en la analítica" no cambia.

## Impact

- `seoaudit/apps/web/lib/analytics/gtag.ts`: nuevos tipos de evento en `AnalyticsEvents`.
- `seoaudit/apps/web/lib/analytics/funnel.ts` (nuevo), con su test: qué errores se reportan y cómo se evita repetir el aviso de límite.
- `seoaudit/apps/web/components/landing/FreeAnalyzer.tsx`: emite los eventos del análisis, el límite y las sugerencias, y deja activo el botón de sugerencias con el cupo agotado.
- `seoaudit/apps/web/components/RegisterForm.tsx`: emite `sign_up_start`.
- `seoaudit/apps/web/content/paginas/es/politica-de-privacidad.mdx` y `content/paginas/en/privacy-policy.mdx`.
- Configuración manual en la propiedad de GA4. No requiere despliegue.
- Sin dependencias nuevas, sin cambios de API y sin datos que migrar.
