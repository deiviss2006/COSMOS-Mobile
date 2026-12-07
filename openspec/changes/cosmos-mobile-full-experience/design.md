# Design

## Context

See `proposal.md` for motivation and `specs/` for the user-visible contracts. La app móvil existente está en `mobile/`, declara Android como única plataforma y usa Expo SDK 58, React Native 0.88.1, TypeScript estricto, Expo Router y Reanimated 4.7.1. Hoy solo hay rutas para Centro y Créditos. `mobile/src/assets/catalog.ts` describe dos recursos y no contiene aún un catálogo científico.

El repositorio hermano `COSMOS` se comprobó en `C:\Users\telefonica\Documents\PROYECTOS\COSMOS` y se consultó solo en lectura. Contiene 14 entradas tipadas con fuentes y unidades en `src/data/`, una experiencia R3F/Three.js 0.187.0, comparador, escáner, retratos y texturas con documentación de procedencia. No existe una especificación principal en `openspec/specs/` que deba modificarse.

La app móvil no declara todavía `expo-gl`, R3F, Three.js, Skia ni almacenamiento persistente. El informe local `docs/phase-01-technical-exploration.md` ya compara renderizadores, establece un objetivo físico provisional de p95 ≤33,3 ms y exige aprobación de una elección definitiva del motor de Odyssey. No hay acceso actual a un dispositivo Android; por ello el trabajo automatizable y las rutas alternativas no dependen de esa aceptación.

## Goals / Non-Goals

**Goals:**

- Crear una experiencia Android completa, nativa, en español y usable sin red para navegación, catálogo, exploración, laboratorio y Asteroid Run.
- Mantener dominio científico y simulación de juego comprobables sin montar React Native ni cargar un contexto gráfico.
- Dar protagonismo visual al Sistema Solar y a la nave mediante composición orbital, instrumentación y capas animadas controladas.
- Mantener equivalentes accesibles de las interacciones gráficas y conservar una alternativa funcional si falla un renderizador.
- Separar evidencia automatizada, pruebas de empaquetado y aceptación física; ninguna medición de dispositivo se sustituye por una prueba de componentes.

**Non-Goals:**

- Modificar, enlazar como dependencia de compilación o publicar el repositorio COSMOS Web.
- Añadir backend, login, telemetría remota, WebView o descargas imprescindibles para jugar o leer el catálogo.
- Declarar que Three.js, Skia o un APK han sido validados físicamente mientras no exista evidencia del dispositivo.
- Elegir definitivamente entre Skia, 2.5D y 3D para el motor de Odyssey sin las comparaciones de Android requeridas por el protocolo existente.
- Completar pruebas físicas, publicar, firmar o generar builds remotos de EAS dentro de esta fase.

## Decisions

### Límites de módulos y rutas

Mantener `mobile/src/app/` como capa de rutas Expo Router y crear módulos concretos bajo `mobile/src/features/expedition/`, `explorer/`, `laboratory/`, `odyssey/`, `settings/` y `credits/`. El layout comparte tokens y navegación; cada módulo conserva sus propios estados y controles. No crear un almacén global de estado para una sola misión o selección local.

Expo Router conservará el stack nativo y el botón Atrás. Una barra personalizada de cuatro destinos principales (Centro, Explorador, Laboratorio y Odyssey) mantiene objetivos táctiles legibles; Configuración y Créditos se alcanzan desde una acción accesible de archivo/menú que se presenta en cada módulo. Así se evita comprimir seis etiquetas en una barra estrecha. Las rutas permanecen navegables directamente en las pruebas y el estado seleccionado deriva de la ruta, no de un segundo estado de navegación.

### Dominio científico y separación del repositorio web

Copiar y adaptar a `mobile/src/domain/science/` los datos y utilidades TypeScript necesarios del catálogo, conservando IDs, variantes discriminadas de magnitud, unidades originales, intervalos, precisión, estado, definiciones, contexto y referencias. El móvil no importará módulos desde `COSMOS`, no compartirá su `node_modules` y no ejecutará código web.

Cada recurso incorporado será una referencia estática empaquetada por Metro y tendrá una fila local de atribución con fuente, titular, licencia o autorización, origen y transformaciones. Usar primero recursos cuya procedencia pueda demostrarse en `src/scenes/journey/assets/PROVENANCE.md`; no redistribuir un póster derivado cuya cadena de derechos no quede acreditada. Mantener `mobile/assets/tierra.webp` como recurso ya atribuido y expandir Créditos con los nuevos recursos permitidos. Las referencias externas se muestran como atribución; no son necesarias para leer el dato local.

Las operaciones de formato y compatibilidad de unidades serán TypeScript puro y conservarán intervalos y estados pendientes. Los valores ausentes no se rellenan con cero ni con estimaciones implícitas. Las pruebas comparan el subconjunto móvil con los datos del repositorio fuente y verifican identidad, referencias, unidades, precisión y resultados de conversión.

### Explorador y sonda gráfica aislada

La navegación visual será una carta orbital interactiva con capas, cuerpos seleccionables, foco editorial en el cuerpo actual e instrumentos periféricos; la lista accesible es un control alternativo, no la composición principal. La ficha y sus magnitudes se mantienen disponibles aunque la escena no se cree.

La integración nativa candidata para cuerpo tridimensional es R3F 9.8.2 con Three.js 0.187.0 y Expo GL de la rama SDK 58 (`expo-gl ~58.0.4` en el informe local). Añadir `expo-asset` solo si el cargador lo requiere y extender Metro para extensiones GLB preservando las extensiones actuales. La sonda se mantendrá aislada de las pantallas científicas para ensayar carga de textura/GLB, ciclo de vida, pérdida de contexto y recuperación. Sin aceptación física, el Explorador conserva una alternativa visual 2D nativa, seleccionable y con ficha completa; la limitación queda registrada como pendiente, no como render 3D aprobado.

Expo Go sirve para navegación, dominio y gráficos que ya estén incluidos en esa versión del SDK. Cualquier módulo/config plugin ausente o cambio de dependencias nativas requiere development build. El arranque offline, la textura/GLB empaquetados y la pérdida de contexto se aceptan en APK preview con Metro cerrado, no solo en Expo Go.

### Laboratorio e instrumentación

El comparador reutiliza IDs y magnitudes del catálogo. La escala proporcional utiliza diámetros comparables; si un diámetro debe derivarse del radio, la fórmula se hace visible. No se comparan directamente temperaturas, gravedad u otras magnitudes con definiciones o contextos incompatibles. Intercambiar cuerpos conserva la selección y actualiza la relación.

El escáner separa la geometría de referencia (retícula o latitudes) de las capas de apariencia. Intensidad, brillo y contraste se etiquetan como ilustrativos cuando no proceden de una medición. La animación de barrido se limita al ciclo de vida de la ruta y la app; el modo reducido conserva la capa final como estado estático.

### Arquitectura del juego y decisión gráfica

Implementar el núcleo de Asteroid Run en TypeScript puro con semilla de misión controlable, paso temporal acotado y eventos de entrada/salida explícitos. El núcleo calcula posición, obstáculos, colisiones, recursos, muestras, dificultad, puntuación, extracción y derrota. Jest puede avanzar la misma semilla con el mismo delta y verificar resultados sin renderer, reloj real o GPU. Al perder foco o pasar a segundo plano el reloj se congela; los resultados solo se guardan al completar la misión.

El renderer consume snapshots de simulación y envía comandos de control, pero no decide colisiones ni puntuación. Mantener una implementación visual nativa funcional como base; no presentar una pantalla estática como partida. Comparar después variantes equivalentes sobre la misma semilla y trayectoria:

| Alternativa | Candidata | Qué permite medir | Estado |
|---|---|---|---|
| 2D | React Native y/o `@shopify/react-native-skia` v2.14.0, incluida en la línea de Expo SDK 58 | Legibilidad, respuesta táctil, partículas, tiempo de dibujo y coste de integración | Prototipo aislado; candidato adecuado al plano de control |
| 2.5D | Atlas de nave/asteroides prerenderizados y capas de paralaje con Skia v2.14.0 | Profundidad cinematográfica, legibilidad de impactos, memoria de atlas y tamaño de APK | Evaluar con recursos de procedencia aprobada; no requiere cámara libre |
| 3D | R3F Native 9.8.2 + Three.js 0.187.0 + Expo GL SDK 58 | Valor de cámara/volumen frente a llamadas de dibujo, fotogramas, calentamiento y recuperación de contexto | Sonda separada; no es la elección por defecto |

El ejercicio usa igual semilla, duración, densidad y trayectoria para las tres alternativas. Registrar vídeo, claridad de colisión, p95 de tiempos de fotograma presentados, memoria, tamaño incremental del APK y esfuerzo. El umbral provisional es p95 ≤33,3 ms por recorrido de diez minutos en calidad base, repetido tres veces en el teléfono de referencia. Los contadores JS no prueban presentación GPU. La selección definitiva sigue pendiente de la evidencia Android y de aprobación; mientras tanto el núcleo y la misión jugable se desarrollan contra la interfaz de renderer y mantienen la alternativa nativa.

### Persistencia local y recuperación

Guardar preferencias pequeñas y el mejor resultado en almacenamiento privado local con claves/versionado y una dependencia Expo-compatible añadida mediante `expo install` (preferencia inicial: `@react-native-async-storage/async-storage`). El registro de récord no contiene datos personales. Validar versión y forma al leer; si está corrupto, registrar un diagnóstico local acotado y recuperar el valor inicial sin bloquear el inicio ni borrar otros datos. No hacer depender cada frame del almacenamiento: persistir en los límites de misión y al cambiar una preferencia.

### Movimiento, accesibilidad y rendimiento

Extender `mobile/src/design/theme.ts` y `mobile/src/ui/` siguiendo el lenguaje ya implementado: espacio profundo, cian orbital, IBM Plex Mono para instrumentación y Space Grotesk para títulos. Priorizar una escena dominante y controles diferenciados, no cuadrículas repetitivas. Las transiciones y órbitas son decorativas y respetan preferencia de movimiento, foco de ruta y `AppState`; la simulación del juego permanece interactiva aunque se reduzcan partículas o parallax.

Los elementos visuales exponen nombres, selección, valores y equivalentes accesibles; la decoración no captura el tacto ni añade ruido a TalkBack. Controles táctiles importantes mantienen al menos 48 dp. Las pruebas Jest validan semántica y cambios de estado; solo Android real puede aceptar TalkBack, fuente ampliada, ergonomía, memoria térmica y suavidad percibida.

## Risks / Trade-offs

- [Risk] El código web contiene recursos derivados o derechos no evidentes en el archivo final → Mitigation: revisar procedencia por recurso, copiar solo recursos cuyo uso esté documentado y mostrar su atribución local.
- [Risk] R3F, GLB o WebP no resuelven desde el bundle Android o un fabricante pierde el contexto → Mitigation: sonda aislada, recursos estáticos, prueba de diez ciclos en APK y Explorador 2D operativo ante error.
- [Risk] Elegir una API gráfica antes de tener mediciones favorece un motor no adecuado → Mitigation: renderer separado, protocolo con misma semilla y decisión final abierta hasta prueba comparable y aprobación.
- [Risk] Un bucle de juego ligado a renderizado o reloj de pared avanza en segundo plano → Mitigation: núcleo determinista, pasos acotados, pausa explícita y prueba de transición de `AppState`.
- [Risk] Datos se convierten sin respetar incertidumbre, precisión o definiciones → Mitigation: portar variantes discriminadas, reusar lógica de unidades con pruebas y excluir comparaciones incompatibles.
- [Risk] La navegación compacta o la instrumentación perjudican acceso por TalkBack y texto grande → Mitigation: cuatro destinos primarios, archivo accesible, etiquetas equivalentes y pruebas físicas separadas.
- [Risk] Un APK de varios módulos excede memoria o tamaño razonable → Mitigation: usar texturas ligeras con procedencia, cargar un renderer por pantalla, liberar recursos al salir y medir tamaño/memoria físicamente.

## Migration Plan

No hay datos de usuarios previos que migrar. Crear rutas y módulos gradualmente manteniendo operativos `/` y `/credits`; guardar solo preferencias y récord versionados. La reversión de cada módulo consiste en retirar su ruta/destino manteniendo catálogo local y Créditos válidos; cualquier dependencia nativa añadida se elimina de manifiesto/lockfile y se vuelve a ejecutar el diagnóstico Expo. No revertir cambios preexistentes del lockfile.

## Implementation and Verification Snapshot

- La navegación, el catálogo local de 14 entradas, Explorador, Laboratorio y la misión jugable Asteroid Run están implementados. La selección de cuerpo/región, recuperación de textura, comparador, escáner, controles y pausa de ciclo de vida tienen cobertura automatizada.
- La última validación pasó lint, TypeScript, 15 suites Jest (41 pruebas), Expo install check, Expo Doctor (20/20) y exportación local Android. El export produjo un bundle JS de 6.1 MB; no equivale a compilación nativa ni a una medición de GPU.
- Odyssey conserva el renderer nativo como implementación funcional; Skia y R3F/Three.js/Expo GL permanecen como sondas y no hay elección gráfica final aprobada. No se distribuyen modelos GLB cuya procedencia individual no estaba documentada.
- Las tareas automatizables de las secciones 1–6 de `tasks.md` están completas. Las cuatro tareas de aceptación Android de la sección 7 siguen abiertas: no hubo dispositivo ni ADB y no se atribuye ninguna prueba física.

## Open Questions

La validación de GL, Skia, rendimiento y ergonomía queda pendiente hasta disponer de un Android de prueba; esta limitación no cambia la arquitectura modular ni detiene las tareas independientes. La decisión final del renderer de Odyssey se conserva abierta conforme a `docs/phase-01-technical-exploration.md`.
