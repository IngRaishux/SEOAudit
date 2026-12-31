# account-profile Specification

## Purpose
Permitir que el usuario edite el nombre de su cuenta desde Ajustes y que la sesión lo refleje sin volver a iniciar sesión.

## Requirements

### Requirement: Cambiar el nombre de la cuenta
La página de ajustes del usuario SHALL mostrar un campo "Nombre", con el nombre actual de la cuenta, para cambiarlo y guardarlo. El nombre MUST tener entre 1 y 100 caracteres tras quitar los espacios de los extremos. Solo el propio usuario MUST poder cambiar su nombre. Tras guardar, el nuevo nombre MUST verse en la aplicación sin cerrar sesión.

#### Scenario: Cambiar el nombre
- **WHEN** un usuario con el nombre `maria.lopez` escribe "María López" en Ajustes y guarda
- **THEN** ve un aviso de éxito, y la aplicación muestra "María López" donde aparece su nombre sin volver a iniciar sesión

#### Scenario: Nombre vacío
- **WHEN** el usuario borra el nombre y guarda
- **THEN** ve un error junto al campo y el nombre no cambia

#### Scenario: Sin sesión
- **WHEN** se envía la petición de cambiar el nombre sin una sesión iniciada
- **THEN** la respuesta es 401 y ningún nombre cambia
