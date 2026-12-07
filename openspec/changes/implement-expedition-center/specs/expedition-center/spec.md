# Spec Delta

## Purpose

Define el destino inicial visual de COSMOS Mobile como una experiencia editorial de expedición espacial que mantiene identidad, accesibilidad y navegación funcional sin depender de red.

## ADDED Requirements

### Requirement: Presentación local de la expedición

La aplicación SHALL presentar el Centro de expedición al abrir una instalación nueva y SHALL obtener su identidad y sus recursos visuales desde archivos locales incluidos en el paquete.

#### Scenario: Primera apertura sin red

- **WHEN** la persona abre COSMOS Mobile desde el lanzador con Metro detenido y sin conectividad
- **THEN** aparece el título «Centro de expedición», la identidad COSMOS y una representación visual local de la Tierra.

#### Scenario: Fallo de carga del retrato

- **WHEN** el recurso local de la Tierra no puede decodificarse
- **THEN** el centro conserva su estructura, muestra una alternativa textual comprensible y mantiene disponibles sus controles funcionales.

### Requirement: Estado y contexto de misión

El Centro SHALL mostrar contexto editorial de la misión sin presentar datos científicos inventados ni controles que aparenten una función inexistente.

#### Scenario: Identificación del punto de partida

- **WHEN** la persona consulta el Centro de expedición
- **THEN** puede identificar la Tierra como punto de partida y leer el estado local de la expedición y su contexto espacial.

#### Scenario: Destino no implementado

- **WHEN** una futura sección todavía no tiene una ruta funcional
- **THEN** esa sección SHALL no mostrarse como acción operativa en el Centro.

### Requirement: Accesibilidad del centro

El Centro SHALL mantener sus controles, títulos y estado visual legibles con TalkBack, texto ampliado y movimiento reducido.

#### Scenario: Navegación con lector de pantalla

- **WHEN** TalkBack recorre el Centro
- **THEN** los elementos decorativos quedan ocultos a la semántica y el encabezado y las acciones implementadas reciben nombres, roles y órdenes de lectura comprensibles.

#### Scenario: Texto ampliado

- **WHEN** el tamaño de texto del teléfono aumenta y el desplazamiento es necesario
- **THEN** el título, el contexto de misión y las acciones permanecen visibles o alcanzables sin superposiciones que impidan su lectura.

#### Scenario: Movimiento reducido

- **WHEN** la preferencia de movimiento reducido está activa
- **THEN** las órbitas y brillos decorativos SHALL reducirse o detenerse sin bloquear la consulta o navegación de la pantalla.
