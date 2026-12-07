# Tasks

Estas son tareas de implementación pendientes de aprobación. Los comandos reproducibles se encuentran en [el diseño](design.md#comandos-futuros-para-powershell-51).

## 1. Base reproducible y control de versiones

Requisitos de [android-toolchain](specs/android-toolchain/spec.md).

- [x] 1.1 Registrar las versiones locales, la raíz Git móvil y el estado inicial de historial e índice. Ejecutar el generador del diseño tras aprobar la implementación. Verificar que existe un único manifiesto de app en `mobile/` y que el generador conserva historial e índice.
- [x] 1.2 Resolver SDK 58 y sus pares con npm, guardar el lockfile y registrar versiones de Node, Expo, RN, React, Router y TypeScript. Ejecutar `npm ci` sobre una copia limpia y comparar el SHA-256 del lockfile antes y después.
- [x] 1.3 Ejecutar `expo install --check` y Expo Doctor. Registrar salida y versiones, investigar cualquier error y, si requiere sustituir la base, documentar el primer fallo reproducible y presentar la alternativa antes de cambiar de SDK.
- [x] 1.4 Verificar con `git check-ignore` que módulos, caché de Expo, credenciales locales y almacenes de firma están excluidos. Comprobar con `git status --short` que manifiesto, configuración y lockfile siguen disponibles para selección individual.

## 2. Calidad y organización modular

Requisitos de [android-toolchain](specs/android-toolchain/spec.md) y distribución de responsabilidades del [diseño](design.md#organización-de-la-aplicación).

- [x] 2.1 Configurar TypeScript estricto, ESLint plano de Expo, el preset Jest y los comandos `lint`, `typecheck` y `test`. Comprobar el éxito de lint y tipos, y ejecutar un caso real con Jest 30 y el preset elegido.
- [x] 2.2 Comprobar sobre una copia temporal que una infracción de la regla `no-debugger` y un valor incompatible con un tipo hacen fallar sus respectivos comandos. Registrar códigos de salida y repetir en la base íntegra.
- [x] 2.3 Ubicar rutas, composición, tokens, manifiesto y pruebas de acuerdo con el diseño. Revisar imports para comprobar que las rutas delegan en sus funciones de producto y que los tests quedan fuera de `src/app/`. Documentar en el proyecto móvil cómo ejecutar las tres comprobaciones.

## 3. Entrada, accesibilidad y recuperación

Requisitos de [expedition-entry](specs/expedition-entry/spec.md).

- [ ] 3.1 Configurar nombre, slug, esquema, identificador candidato, versión, icono y arranque. Verificar los campos efectivos con `npx.cmd expo config --type public` y el nombre e icono en el lanzador al instalar el cliente propio.
- [ ] 3.2 Implementar únicamente Centro y Créditos con Expo Router. Probar rutas reales con la utilidad de Router y Testing Library, localizando «Créditos» por nombre y rol y comprobando el regreso al centro. En Expo Go compatible, repetir el recorrido con el botón Atrás físico o del sistema.
- [x] 3.3 Inyectar una excepción de renderizado en la ruta de Créditos desde el test. Comprobar el mensaje en español y el regreso al centro mediante la acción de recuperación.
- [ ] 3.4 Comprobar en Android con TalkBack el anuncio de los títulos, la activación y el foco de regreso. Con la fuente máxima disponible y movimiento reducido, verificar que se puede leer todo el crédito y activar los controles. Registrar el dispositivo y los ajustes ensayados.

## 4. Recursos empaquetados y atribución

Requisitos de [bundled-resources](specs/bundled-resources/spec.md).

- [x] 4.1 Incluir una marca autorizada con ID estable y referencia estática. Comprobar con una prueba de inventario que dispone de texto alternativo, titular, origen, condiciones de uso y modificaciones aplicables. Verificar que Créditos muestra esos datos localmente.
- [x] 4.2 Cubrir por separado un ID desconocido y un fallo de decodificación simulado. Verificar alternativa textual, navegación disponible y diagnóstico local con ID y causa. Introducir en una copia de verificación una regresión en la alternativa y comprobar que Jest falla.
- [x] 4.3 Ejecutar los tres comandos de calidad sobre la base íntegra con los casos definitivos de navegación y recursos. Registrar la salida y comprobar que el fallo inducido solo afecta a la copia temporal.

## 5. Distribución y aceptación en Android físico

Requisitos de [android-distribution](specs/android-distribution/spec.md) y aceptación integrada de entrada y recursos.

- [x] 5.1 Definir `development`, `preview` y `production` en `mobile/eas.json` y revisar identidad, exclusiones y firma. Verificar en la configuración efectiva cliente propio de desarrollo, APK preview interno autónomo y AAB de producción. Mantener fuera del control de versiones las credenciales.
- [ ] 5.2 Con una vía de compilación autorizada, instalar el development build en el teléfono y conectarlo a Metro. Registrar modelo, API, versión y perfil. Repetir Centro–Créditos–Atrás y verificar la identidad del lanzador.
- [ ] 5.3 Obtener el APK preview firmado por la vía autorizada. Registrar SHA-256 y versión, instalar sin datos previos, detener Metro y activar modo avión con Wi-Fi desactivado antes del primer arranque. Verificar recurso, lectura de créditos y regreso al centro.
- [ ] 5.4 Terminar el proceso, reabrir desde el lanzador todavía offline y repetir el recorrido. Registrar resultado y asociar la evidencia al mismo hash del APK y al dispositivo.

## Workflow follow-up

- Conservar las tareas abiertas hasta disponer de su evidencia. Revisar la aceptación del bootstrap y su validación estricta antes de solicitar el archivo del cambio.
- Para el trabajo posterior, usar el [alcance de validate-native-rendering](validate-native-rendering.md) al preparar esa propuesta. La medición de GPU y la comparación de motores se ejecutan en sus propios cambios.
