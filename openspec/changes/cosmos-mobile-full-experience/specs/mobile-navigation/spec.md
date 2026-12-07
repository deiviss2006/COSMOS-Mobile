# Spec Delta

## Purpose

Permite recorrer los módulos nativos de COSMOS Mobile mediante una navegación coherente, accesible y disponible sin conexión, con controles de sistema que conservan el comportamiento esperado en Android.

## ADDED Requirements

### Requirement: Acceso a los destinos de la aplicación
La aplicación SHALL ofrecer destinos funcionales para Centro de expedición, Explorador, Laboratorio orbital, COSMOS Odyssey, Configuración y Créditos, con el destino actual identificable y controles accesibles.

#### Scenario: Selección de un destino
- **WHEN** la persona activa un destino desde la navegación principal
- **THEN** la aplicación muestra su módulo real y anuncia qué destino está seleccionado

#### Scenario: Destino actual con tecnología de movimiento reducida
- **WHEN** el sistema o la preferencia local reduce el movimiento
- **THEN** el destino cambia sin depender de una transición animada y conserva el mismo contenido y controles

### Requirement: Retorno con navegación Android
La aplicación SHALL mantener un historial de navegación nativo para que Atrás regrese al destino anterior sin perder la selección de módulo.

#### Scenario: Atrás desde un módulo
- **WHEN** la persona pulsa Atrás de Android desde un destino distinto del Centro
- **THEN** la aplicación vuelve al destino previo de la pila y actualiza el indicador de selección

### Requirement: Preferencias locales de movimiento
Configuración SHALL permitir mantener el ajuste del sistema o solicitar movimiento decorativo reducido, aplicar la selección de inmediato y conservarla localmente sin conexión.

#### Scenario: Preferencia reducida seleccionada
- **WHEN** la persona activa movimiento reducido en Configuración
- **THEN** las pantallas mantienen sus acciones disponibles y sustituyen los bucles decorativos por estados estáticos

#### Scenario: Primer inicio sin preferencia guardada
- **WHEN** la aplicación se inicia sin una preferencia local previa
- **THEN** el movimiento decorativo sigue el ajuste de accesibilidad del sistema

### Requirement: Destinos disponibles sin red
La navegación, Configuración y Créditos SHALL presentar su contenido y permitir regresar entre destinos sin requerir servicios remotos.

#### Scenario: Navegación en modo avión
- **WHEN** la persona abre los seis destinos con la aplicación sin conexión
- **THEN** cada destino muestra sus controles locales o identifica claramente cualquier función que necesite conexión, sin bloquear la navegación
