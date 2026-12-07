# Proposal

## Why

COSMOS Mobile necesita un punto de entrada Android que se pueda instalar, probar y abrir sin conexión antes de incorporar el catálogo o el explorador 3D. La fase de investigación identificó recursos locales y un stack candidato. Falta demostrar que esa base se reproduce desde el lockfile y funciona en el teléfono de referencia.

## What Changes

- Preparar en `mobile/` una app nativa en español con Expo SDK 58 como candidato, React Native, Expo Router y TypeScript estricto.
- Dar al Centro de expedición y a los Créditos un recorrido mínimo que permita verificar la identidad, la navegación Android, TalkBack y el arranque offline.
- Empaquetar un recurso de identidad con su atribución, definir la recuperación ante fallos y establecer las comprobaciones de lint, tipos y pruebas automatizadas.
- Definir perfiles de desarrollo y distribución interna. Verificar en Android la diferencia entre iterar con Metro y abrir por primera vez el APK preview en modo avión.
- Reservar los límites de dominio, módulos científicos, Odyssey, gráficos, servicios nativos y persistencia. Las funciones de producto se incorporarán con el cambio que las consuma.

## Capabilities

### New Capabilities

- `android-toolchain`: instalación reproducible, verificación automatizada y control de versiones de la base Android.
- `expedition-entry`: identidad local, recorrido Centro–Créditos y accesibilidad del punto de entrada.
- `bundled-resources`: resolución, atribución y recuperación de recursos locales.
- `android-distribution`: perfiles de ejecución, identificación del artefacto y aceptación offline en teléfono físico.

### Modified Capabilities

## Impact

La implementación afectaría a la nueva app móvil, su configuración y sus pruebas. El catálogo completo, las pantallas del Explorador y el Laboratorio, las escenas y las misiones corresponden a cambios posteriores. La prueba de la Tierra y COSMOS-01 se especificará como `validate-native-rendering`. El motor de Odyssey se decidirá mediante una comparación física específica. La aprobación de este documento precede a la implementación.
