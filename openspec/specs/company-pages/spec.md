# company-pages Specification

## Purpose
Páginas de empresa de SEObab (Contacto y Nosotros, en español e inglés) y la columna "Empresa" del pie de página que enlaza a ellas y a las páginas legales, para dar confianza a quien evalúa el servicio.

## Requirements

### Requirement: Página de contacto
El sitio SHALL publicar una página de contacto en `/contacto` (español) y `/en/contact` (inglés), indexable y declarada como traducción. MUST mostrar el correo `contactus@seobab.com` como enlace, el tiempo de respuesta "en menos de 2 días hábiles" ("within 2 business days") y el formulario de contacto. Si el formulario no está disponible, la página MUST seguir mostrando el correo.

#### Scenario: Visitante abre la página
- **WHEN** un visitante abre `/contacto`
- **THEN** ve el correo de contacto, el tiempo de respuesta y el formulario

#### Scenario: Formulario no disponible
- **WHEN** la verificación anti-robots o el envío de correo no están configurados
- **THEN** la página muestra el correo y no muestra el formulario

### Requirement: Página Nosotros
El sitio SHALL publicar una página "Nosotros" en `/nosotros` (español) y `/en/about` (inglés), indexable y declarada como traducción, con por qué nació SEObab, su misión y qué lo distingue (SEO y GEO, español e inglés, pensado para negocios y agencias). La página MUST NOT incluir nombres, fotos ni ubicación de personas, ni cifras de uso.

#### Scenario: Lectura de Nosotros
- **WHEN** un visitante abre `/en/about`
- **THEN** ve el origen, la misión y lo que distingue a SEObab, en inglés y sin datos de personas

### Requirement: Columna "Empresa" del pie
El pie de las páginas públicas SHALL tener una columna "Empresa" ("Company") con enlaces, en el idioma de la página, a Nosotros, Contacto, Aviso de privacidad y Términos, y el botón "Cookies" cuando la medición está configurada. La columna "Recursos" MUST NOT repetir las páginas de empresa ni las legales.

#### Scenario: Pie en español
- **WHEN** un visitante abre `/` y llega al pie
- **THEN** la columna "Empresa" enlaza a `/nosotros`, `/contacto`, `/politica-de-privacidad` y `/terminos`
- **AND** "Recursos" no muestra Nosotros ni Contacto

#### Scenario: Pie en inglés
- **WHEN** un visitante abre `/en/agencies` y llega al pie
- **THEN** la columna "Company" enlaza a `/en/about`, `/en/contact`, `/en/privacy-policy` y `/en/terms`
