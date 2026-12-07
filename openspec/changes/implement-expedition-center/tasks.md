# Tasks

## 1. Sistema visual compartido

Requisitos: `expedition-design-system`.

- [x] 1.1 Consolidar en `mobile/src/design/theme.ts` los tokens semánticos, espacios y estados necesarios para el Centro y verificar que `typecheck` y `lint` siguen pasando.
- [x] 1.2 Revisar `mobile/src/ui/` y adaptar los marcos, órbitas y fondo compartidos para excluir decoración de la semántica y exponer áreas táctiles reales; verificar mediante renderizado accesible y pruebas de componentes.
- [x] 1.3 Completar el mock de Reanimated usado por Jest con las APIs que ejecuta el Centro y comprobar que la suite de navegación vuelve a renderizar sin el fallo `useSharedValue`.

## 2. Composición del Centro

Requisitos: `expedition-center`.

- [x] 2.1 Replantear `mobile/src/features/expedition/Center.tsx` como composición editorial con identidad, estado de misión, Tierra protagonista y contexto local; verificar que el encabezado y el estado quedan visibles sin red.
- [x] 2.2 Eliminar o posponer cualquier acción que no tenga ruta implementada y conservar solo Créditos; verificar con pruebas de navegación que el Centro no contiene controles no funcionales.
- [x] 2.3 Integrar movimiento reducido y ciclo de vida seguro en las animaciones del Centro y verificar con mocks que desmontar o pausar cancela las animaciones activas.
- [x] 2.4 Mantener la alternativa textual y el diagnóstico local ante recurso desconocido o fallo de decodificación; verificar los casos existentes de `resources.test.tsx`.

## 3. Pruebas de comportamiento

Requisitos: `expedition-center` y `expedition-design-system`.

- [x] 3.1 Añadir o actualizar pruebas accesibles del título, estado, retrato y acción Créditos; comprobar que pasan con `npm test -- --runInBand`.
- [x] 3.2 Cubrir texto amplio y movimiento reducido en una prueba de semántica o composición disponible en Jest; registrar cualquier limitación que solo pueda comprobarse físicamente.
- [x] 3.3 Ejecutar `npm run lint`, `npm run typecheck`, `npm test -- --runInBand` y `npx expo-doctor`; registrar resultados sin ocultar fallos.

## 4. Validación física Android pendiente

Requisitos: `expedition-center`, evidencia fuera de la suite automatizada.

- [ ] 4.1 Instalar el APK preview o development build aprobado en el teléfono de referencia y repetir el recorrido Centro–Créditos–Atrás con modo avión; registrar modelo, API, perfil y hash.
- [ ] 4.2 Con TalkBack y texto ampliado disponibles, validar título, acciones, foco de regreso y ausencia de áreas interactivas decorativas en el teléfono.
- [ ] 4.3 Observar estabilidad visual y memoria del Centro durante una sesión corta sin afirmar 60 FPS salvo que existan trazas de presentación que lo acrediten.

## Workflow follow-up

- Mantener este cambio abierto hasta completar las verificaciones físicas asignadas a la tarea 4.
- No archivar el cambio mientras falten pruebas físicas, validaciones visuales o tareas de implementación pendientes.
