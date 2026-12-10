// Fragmentos de <head> como los generan WordPress y sus plugins SEO (recortados)

export const WP_YOAST = `<!DOCTYPE html><html lang="es-MX"><head>
<!-- This site is optimized with the Yoast SEO plugin v23.5 - https://yoast.com/wordpress/plugins/seo/ -->
<title>Inicio - Hotel</title>
<link rel="canonical" href="https://hotel.mx/" />
<script type="application/ld+json" class="yoast-schema-graph">{"@context":"https://schema.org"}</script>
<!-- / Yoast SEO plugin. -->
<link rel='stylesheet' href='https://hotel.mx/wp-includes/css/dist/block-library/style.min.css?ver=6.6' />
<link rel="https://api.w.org/" href="https://hotel.mx/wp-json/" />
<meta name="generator" content="WordPress 6.6.2" />
</head><body></body></html>`;

export const WP_RANK_MATH = `<!DOCTYPE html><html lang="es"><head>
<!-- Search Engine Optimization by Rank Math - https://rankmath.com/ -->
<title>Blog</title>
<script type="application/ld+json" class="rank-math-schema">{"@context":"https://schema.org"}</script>
<!-- /Rank Math WordPress SEO plugin -->
<script src="https://tienda.mx/wp-content/themes/astra/assets/js/frontend.min.js"></script>
</head><body></body></html>`;

export const WP_NO_PLUGIN = `<!DOCTYPE html><html><head><title>Sitio</title>
<meta name="generator" content="WordPress 6.5" />
</head><body><img src="/wp-content/uploads/2026/05/logo.png" alt=""></body></html>`;

// WP Rocket / Autoptimize quitan comentarios y meta generator; quedan las rutas y la clase del schema
export const WP_YOAST_MINIFIED = `<!DOCTYPE html><html><head><title>Sitio</title><script type="application/ld+json" class="yoast-schema-graph yoast-schema-graph--main">{}</script><link rel="stylesheet" href="/wp-content/cache/min/1/style.css"></head><body></body></html>`;

export const NOT_WORDPRESS = `<!DOCTYPE html><html lang="es"><head><title>App</title>
<meta name="generator" content="Next.js" />
<link rel="stylesheet" href="/_next/static/css/app.css" />
</head><body><p>Cómo instalar wp-content en tu servidor</p></body></html>`;
