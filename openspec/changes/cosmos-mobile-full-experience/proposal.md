# Proposal

## Why

COSMOS Mobile solo ofrece actualmente el Centro de expedición y Créditos, mientras que el repositorio hermano COSMOS ya contiene un catálogo científico trazable, retratos, un comparador y un escáner que pueden orientar la experiencia nativa. Esta fase convierte la aplicación en una expedición Android navegable y jugable, conservando el funcionamiento sin conexión y sin acoplar la distribución móvil al proyecto web.

## What Changes

- Incorporar navegación nativa accesible entre Centro, Explorador, Laboratorio orbital, COSMOS Odyssey, Configuración y Créditos, con estado de destino, Atrás de Android y transiciones coherentes.
- Portar al paquete móvil los datos científicos seleccionados del catálogo de COSMOS, preservando IDs, unidades, precisión, estados de verificación, referencias y procedencia; mantener el repositorio web en modo lectura.
- Crear un Explorador interactivo con selección de cuerpos, fichas científicas y presentación visual orbital. Evaluar Three.js/R3F Native con Expo GL en una prueba aislada y conservar una alternativa nativa funcional cuando GL o la validación física no estén disponibles.
- Crear el Laboratorio orbital con comparación proporcional, magnitudes compatibles y verificables, selección de cuerpos y escáner con barrido y capas explícitamente ilustrativas.
- Implementar COSMOS Odyssey — Asteroid Run como misión jugable con simulación separada del renderizador, control táctil, obstáculos, colisiones, energía, integridad, muestras, puntuación, dificultad progresiva, pausa, reinicio, victoria/derrota y récord local.
- Comparar Skia v2 2D, composición 2.5D y R3F/Expo GL con evidencia equivalente antes de fijar la arquitectura gráfica del juego; la indisponibilidad de un teléfono no bloquea la simulación ni la alternativa visual funcional.
- Refinar la identidad visual compartida, el movimiento, las microinteracciones y la instrumentación, respetando movimiento reducido, accesibilidad, rendimiento y ciclos de vida Android.
- Mantener sin completar las pruebas físicas que no se hayan ejecutado. No realizar commits, push, publicaciones ni builds remotos de EAS.

## Capabilities

### New Capabilities

- `mobile-navigation`: destinos nativos, selección accesible, historial y comportamiento de navegación Android.
- `planetary-catalog`: catálogo local, unidades, precisión, estados de verificación, referencias y procedencia de datos.
- `planetary-explorer`: exploración interactiva, ficha de cuerpo, presentación orbital y recuperación ante indisponibilidad gráfica.
- `orbital-laboratory`: comparación planetaria proporcional, datos científicos y escáner ilustrativo.
- `odyssey-asteroid-run`: reglas, controles, ciclo de misión y progreso local de Asteroid Run.

### Modified Capabilities

Ninguna. `openspec/specs/` no contiene capacidades principales existentes; los cambios activos de arranque y centro permanecen abiertos y conservan sus tareas físicas pendientes.

## Impact

Se añadirán rutas y módulos bajo `mobile/src/app/` y `mobile/src/features/`, un dominio científico local bajo `mobile/src/domain/`, recursos móviles con procedencia, pruebas automatizadas y documentación técnica. La evaluación gráfica puede requerir `expo-gl`, `expo-asset` y/o `@shopify/react-native-skia` y un development build; cualquier cambio de dependencias nativas quedará sujeto a validación de compatibilidad. El repositorio hermano `COSMOS` se consultará solo en lectura. No se introducirán backend, WebView ni dependencia de red para el catálogo, la navegación o la misión.
