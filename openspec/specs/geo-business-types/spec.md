# geo-business-types Specification

## Purpose
Ampliar el catálogo de tipos del perfil GEO con restaurantes, cafeterías, clínicas, dentistas, médicos y tiendas, cada uno con su familia, su organización padre y sus sugerencias propias.

## Requirements

### Requirement: Catálogo de tipos de negocio
El perfil del negocio SHALL admitir los tipos `Organization`, `LocalBusiness`, la familia de alojamiento (`LodgingBusiness`, `Hotel`, `Resort`, `BedAndBreakfast`, `Hostel`, `Motel`, `VacationRental`), `Restaurant`, `CafeOrCoffeeShop`, `MedicalClinic`, `Dentist`, `Physician`, `Store` y `OnlineStore`. Un tipo fuera del catálogo MUST rechazarse indicando los permitidos.

#### Scenario: Elegir restaurante
- **WHEN** un usuario cambia el tipo de una entidad del perfil a `Restaurant`
- **THEN** el perfil se guarda con ese tipo

#### Scenario: Tipo no admitido
- **WHEN** se envía un perfil con una entidad de tipo `Product`
- **THEN** la validación lo rechaza indicando los tipos permitidos

### Requirement: Familia de cada tipo
Cada tipo SHALL evaluarse con las reglas de su familia: `Restaurant` y `CafeOrCoffeeShop` (vía `FoodEstablishment`), `MedicalClinic`, `Dentist` y `Physician` (vía `MedicalBusiness`) y `Store` como `LocalBusiness`; `OnlineStore` como `Organization`. Un nodo de un subtipo MUST satisfacer a una entidad de su tipo padre, como ya ocurre con `Hotel` y `LocalBusiness`.

#### Scenario: Clínica sin teléfono
- **WHEN** la revisión evalúa un nodo `MedicalClinic` sin `telephone`
- **THEN** lo marca incompleto por faltar una propiedad requerida de `LocalBusiness`

#### Scenario: Subtipo compatible
- **WHEN** el perfil declara una entidad `LocalBusiness` y la página tiene un nodo `Dentist`
- **THEN** la revisión no lo marca como tipo incorrecto

### Requirement: Organización padre
Una entidad del perfil SHALL poder tener como organización padre cualquier otra entidad de la familia `Organization`, incluida una `OnlineStore`. Las entidades de la familia `LocalBusiness` MUST NOT ofrecerse como padre.

#### Scenario: Tienda física de una tienda en línea
- **WHEN** el perfil tiene una entidad `OnlineStore` y una entidad `Store`
- **THEN** la `OnlineStore` aparece entre las organizaciones padre que puede elegir la `Store`, y el JSON-LD generado de la `Store` la enlaza con `parentOrganization`

#### Scenario: Un negocio local no es padre
- **WHEN** el perfil tiene una entidad `Hotel` y otra `Restaurant`
- **THEN** ninguna de las dos aparece como organización padre posible de la otra

### Requirement: Sugerencias propias del tipo
Además de las de su familia, cada tipo de sector SHALL tener sugerencias propias que no cuentan para el estado: `Restaurant` y `CafeOrCoffeeShop`: `servesCuisine`, `hasMenu`, `acceptsReservations`, `openingHoursSpecification`; `MedicalClinic`, `Dentist` y `Physician`: `medicalSpecialty`, `openingHoursSpecification`; `Store`: `openingHoursSpecification`, `paymentAccepted`; `OnlineStore`: `paymentAccepted`.

#### Scenario: Restaurante sin menú
- **WHEN** la revisión evalúa un nodo `Restaurant` completo en lo requerido y sin `hasMenu`
- **THEN** su estado no empeora y `hasMenu` aparece entre las sugerencias
