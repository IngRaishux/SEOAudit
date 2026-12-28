# legal-pages Specification

## Purpose
Términos de uso y aviso de privacidad de SEObab en español e inglés, con responsable y domicilio de plantilla hasta confirmarlos, y el aviso de aceptación que se muestra al crear una cuenta.

## Requirements

### Requirement: Términos de uso
El sitio SHALL publicar términos de uso en `/terminos` (español) y `/en/terms` (inglés), declarados como traducción uno del otro y sin indexar. MUST cubrir: el servicio y su estado de beta, las cuentas, el uso aceptable (solo auditar sitios propios o con permiso), los límites del plan gratis, que hoy no hay pagos, la titularidad y la revisión del contenido generado con IA, la limitación de responsabilidad, los cambios a los términos y la ley mexicana como ley aplicable.

#### Scenario: Lectura de los términos
- **WHEN** un visitante abre `/terminos`
- **THEN** ve todos los apartados indicados con su fecha de última actualización

#### Scenario: Sin indexar
- **WHEN** se solicita `/terminos` o `/en/terms`
- **THEN** la página declara `noindex` y no aparece en `sitemap.xml`, en `llms.txt` ni en la columna "Recursos" del pie

### Requirement: Responsable y domicilio de plantilla
Mientras el titular no los confirme, el aviso de privacidad y los términos SHALL mostrar el responsable como "[responsable a confirmar]" y el domicilio como "[domicilio a confirmar]" ("[controller to be confirmed]" y "[address to be confirmed]" en inglés), junto al correo de contacto. Los textos MUST NOT inventar un nombre, una razón social ni una dirección.

#### Scenario: Responsable en el aviso
- **WHEN** un visitante lee el apartado del responsable en el aviso de privacidad en español
- **THEN** ve "[responsable a confirmar]", "[domicilio a confirmar]" y `contactus@seobab.com`

### Requirement: Aviso de privacidad con finalidades
La política de privacidad en español SHALL titularse "Aviso de privacidad", sin cambiar su URL. En los dos idiomas MUST separar las finalidades primarias (prestar el servicio, enviar lo que el usuario pide y proteger el servicio) de las secundarias (consejos por correo y medición), indicar que las secundarias requieren consentimiento y cómo negarse o retirarlo, y describir los datos del formulario de contacto.

#### Scenario: Negarse a las finalidades secundarias
- **WHEN** un visitante lee las finalidades del aviso
- **THEN** ve que puede negarse a los consejos por correo dejando la casilla sin marcar o escribiendo al correo de contacto, y a la medición desde "Cookies" en el pie

#### Scenario: Misma URL
- **WHEN** un visitante abre `/politica-de-privacidad`
- **THEN** ve la página con el título "Aviso de privacidad"

### Requirement: Aceptación al crear una cuenta
El formulario de registro SHALL mostrar, junto a las acciones de registro, el texto "Al crear tu cuenta aceptas los Términos y el Aviso de privacidad" ("By creating your account you accept the Terms and the Privacy policy"), con enlaces a las páginas del idioma de la interfaz que se abren sin perder el formulario. El texto MUST aplicar tanto al registro con correo como al registro con Google, y MUST NOT añadir una casilla obligatoria.

#### Scenario: Registro en español
- **WHEN** un visitante abre `/register` con la interfaz en español
- **THEN** ve el texto de aceptación con enlaces a `/terminos` y `/politica-de-privacidad`

#### Scenario: Enlace sin perder el formulario
- **WHEN** el visitante ya escribió su nombre y pulsa el enlace a los términos
- **THEN** los términos se abren en otra pestaña y el formulario conserva lo escrito
