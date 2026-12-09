# Tasks

## 1. Navegación nativa y configuración

Requisitos: `mobile-navigation`.

- [x] 1.1 Crear rutas funcionales para Explorador, Laboratorio, Odyssey, Configuración y mantener Centro/Créditos; implementar navegación personalizada con cuatro destinos principales y acceso accesible a Archivo, y verificar selección, retorno Atrás y rutas directas en Jest.
- [x] 1.2 Incorporar la preferencia local de movimiento (sistema/reducido), su recuperación ante almacenamiento ausente o inválido y aplicación inmediata; verificar valores iniciales, persistencia y semántica con pruebas automatizadas.
- [x] 1.3 Integrar Créditos y el estado de destino en todas las rutas, conservar sus atribuciones y actualizar `mobile/README.md`; verificar que las seis áreas abren sin red simulada y que los cambios preservan las pruebas existentes de navegación.

## 2. Catálogo científico local

Requisitos: `planetary-catalog`.

- [x] 2.1 Adaptar las 14 entradas y referencias de COSMOS a `mobile/src/domain/science/` sin importar desde el repositorio hermano; revisar cada recurso candidato contra `PROVENANCE.md`, registrar únicamente atribuciones permitidas y verificar IDs únicos, fuentes resolubles y manifiesto de créditos con pruebas.
- [x] 2.2 Portar las operaciones de formato y conversión compatibles preservando intervalos, precisión, estados no verificados y normalización pendiente; verificar conversiones y errores de unidades incompatibles mediante pruebas de dominio.
- [x] 2.3 Añadir pruebas de paridad de datos y documentación local de procedencia/licencias; verificar que el conjunto móvil incluye las 14 entradas, no modifica `COSMOS` y resuelve las fichas sin conexión.

## 3. Explorador planetario

Requisitos: `planetary-explorer` y `planetary-catalog`.

- [x] 3.1 Implementar una carta orbital inmersiva, selección por interacción y control accesible equivalente; verificar selección de cuerpos y regiones, etiquetas TalkBack y navegación con consultas accesibles.
- [x] 3.2 Crear la ficha científica vinculada al ID seleccionado con medidas, fuentes, estados ausentes y alternativa gráfica estable; verificar que una imagen o renderer fallido conserva ficha, navegación y selector.
- [x] 3.3 Integrar R3F/Three.js/Expo GL en el Explorador con esfera texturizada, luces, atmósferas diferenciadas, gestos de rotación/pellizco y límite de error con fallback visual; verificar resolución de módulos y pruebas enfocadas, sin afirmar aceptación física Android.
- [x] 3.4 Documentar dependencias, licencias y limitaciones de la sonda en `mobile/README.md` y en este cambio; verificar que no hay imports ni modificaciones del repositorio COSMOS Web.

## 4. Laboratorio orbital

Requisitos: `orbital-laboratory` y `planetary-catalog`.

- [x] 4.1 Implementar selección/intercambio de dos cuerpos, escala proporcional, relación de diámetros y lectura de magnitudes compatibles; verificar tamaños, datos ausentes, precisión y contextos no comparables con pruebas de dominio e interfaz.
- [x] 4.2 Implementar el escáner sobre la geometría 3D con retícula esférica de latitud/longitud, paralelos, capa ilustrativa y barrido luminoso adherido al modelo; verificar cambios de capa, identificación de intensidad no científica, accesibilidad y estado estático con movimiento reducido.
- [x] 4.3 Documentar la distinción entre mediciones y material visual ilustrativo; verificar con pruebas que toda cifra comparada resuelve unidades y fuente local.

## 5. COSMOS Odyssey — Asteroid Run

Requisitos: `odyssey-asteroid-run`.

- [x] 5.1 Crear la simulación TypeScript pura con semilla y paso temporal controlables para nave, campo parallax, asteroides, colisiones, energía, integridad, muestras, puntuación, extracción y dificultad; verificar resultados deterministas y límites con pruebas unitarias.
- [x] 5.2 Crear una interfaz desacoplada entre snapshots de simulación y renderer, y un renderer nativo funcional jugable; verificar que movimiento, colisiones y puntuación provienen del núcleo y no de una pantalla estática.
- [x] 5.3 Probar en una escena aislada Skia v2.14 2D/2.5D y R3F/Three.js/Expo GL con semilla y escenario equivalentes; automatizar carga, controles y alternativa visual, y documentar qué mediciones no pueden aceptarse sin Android físico.
- [x] 5.4 Implementar control táctil continuo y alternativa discreta accesible, HUD de energía/integridad/puntuación/muestras, pausa, ciclo de vida en segundo plano, reinicio, victoria y derrota; verificar cada transición con reloj simulado y consultas accesibles.
- [x] 5.5 Persistir el mejor resultado local con versión y recuperación ante registro inválido; verificar que la partida pausa sin avance en segundo plano y que el récord se recupera tras remontaje de la pantalla en pruebas.
- [x] 5.6 Documentar controles, límites de movimiento, datos guardados y estado de selección gráfica en `mobile/README.md`; verificar que la documentación coincide con la implementación jugable y no afirma aceptación física.

## 6. Refinamiento visual e integración

Requisitos: `mobile-navigation`, `planetary-explorer`, `orbital-laboratory` y `odyssey-asteroid-run`.

- [x] 6.1 Unificar tipografía, jerarquía editorial, órbitas, partículas, instrumentación, transiciones y microinteracciones mediante los tokens compartidos; verificar que cada ruta conserva foco visual y acciones diferenciadas sin tarjetas repetitivas.
- [x] 6.2 Verificar movimiento reducido, foco de ruta, `AppState`, áreas táctiles y equivalentes accesibles en módulos científicos y juego; ejecutar pruebas de ciclo de vida y accesibilidad y documentar límites que requieren Android.
- [x] 6.3 Ejecutar `npm run lint`, `npm run typecheck`, `npm test -- --runInBand`, `npx expo-doctor` y `npx expo export --platform android`; registrar resultados reales, resolver errores introducidos y actualizar `mobile/README.md`.

## 7. Aceptación física Android pendiente

Requisitos: evidencia de `planetary-explorer`, `orbital-laboratory`, `odyssey-asteroid-run` y `mobile-navigation`.

- [ ] 7.1 En development build y APK preview, validar carga en frío sin red de catálogo, texturas/GLB, seis destinos, Atrás y recuperación tras diez ciclos de entrada/salida; registrar modelo, API, perfil y errores de contexto.
- [ ] 7.2 Con TalkBack y texto ampliado, validar las áreas táctiles, controles equivalentes, jerarquía, orientación y legibilidad de todas las rutas; registrar limitaciones sin sustituir el resultado por pruebas Jest.
- [ ] 7.3 Comparar en el teléfono de referencia Skia 2D, 2.5D y R3F/GL con igual semilla y escenario; registrar vídeo, memoria, tamaño incremental y tres recorridos de diez minutos con p95 de fotogramas presentados frente al objetivo ≤33,3 ms, y solicitar aprobación antes de fijar el renderer de Odyssey.
- [ ] 7.4 Completar prueba de misión con pausas, segundo plano, colisiones, muestras, victoria, derrota, reinicio y recuperación del récord tras cierre; registrar evidencia de dispositivo y mantener cualquier caso no probado pendiente.

## Workflow follow-up

- Mantener este cambio abierto mientras existan tareas de implementación o aceptación física pendientes; no archivar cambios incompletos.
- No realizar commits, push, publicaciones ni builds remotos de EAS sin autorización.
