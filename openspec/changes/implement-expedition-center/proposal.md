# Proposal

## Why

El Centro de expedición existente ya demuestra navegación y empaquetado local, pero su composición todavía funciona como una presentación vertical convencional y no expresa una misión espacial propia. Esta fase debe transformar esa base sin duplicar COSMOS Web ni depender de servicios remotos, y debe corregir el bloqueo actual de las pruebas de navegación provocado por el mock de Reanimated.

## What Changes

- Consolidar el sistema visual móvil con una escala tipográfica accesible, tokens semánticos, marcos instrumentales, estados de interacción y fondos orbitales reutilizables.
- Replantear la pantalla principal como una experiencia editorial y cinematográfica con la Tierra como protagonista, instrumentación científica, estado de misión y accesos locales preparados para producto.
- Presentar únicamente accesos que tengan un destino implementado. Créditos permanece habilitado; otros destinos solo aparecen cuando exista una ruta funcional o se dejan fuera de esta fase.
- Preservar la recuperación ante recursos fallidos, las áreas táctiles, TalkBack, movimiento reducido y el comportamiento nativo de navegación Android.
- Reparar la simulación de Reanimated en Jest y ampliar las pruebas de navegación y composición sin eliminar casos existentes.

## Capabilities

### New Capabilities

- `expedition-center`: comportamiento visual e interactivo del destino inicial, incluida la identidad, el retrato orbital, el estado de expedición y la navegación disponible.
- `expedition-design-system`: tokens, tipografía, instrumentos visuales y microinteracciones compartidos por el Centro de expedición y futuras pantallas.

### Modified Capabilities

## Impact

El cambio afecta al Centro de expedición, al tema compartido y a componentes de interfaz existentes en `mobile/src/features/expedition/`, `mobile/src/design/` y `mobile/src/ui/`. También modifica las pruebas de navegación y el mock de Reanimated en `mobile/tests/`. No incorpora Three.js, catálogos científicos, Odyssey, persistencia ni dependencias nuevas. Los recursos usados siguen siendo locales y autorizados.
