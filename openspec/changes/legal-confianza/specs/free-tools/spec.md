## ADDED Requirements

### Requirement: Aviso de solo información pública
Todo formulario que lanza el análisis gratuito (hero, llamada final, sección de herramientas gratuitas y páginas de contenido) SHALL mostrar junto al campo de URL el texto "Solo leemos información pública de tu sitio. No pedimos contraseñas." ("We only read public information from your site. We never ask for passwords."), en el HTML del servidor.

#### Scenario: Hero en inglés
- **WHEN** un visitante sin sesión abre `/en`
- **THEN** ve el aviso en inglés junto al campo de URL del hero

#### Scenario: Analizador en una página de contenido
- **WHEN** un visitante abre `/auditoria-seo-gratis`
- **THEN** el analizador incrustado muestra el aviso junto a su campo de URL
