# COSMOS Mobile — Phase 01: Technical Exploration

**Informe de decisión · Android · 6 de diciembre de 2026**

La base propuesta es **Expo SDK 58, React Native 0.88.1, React 19.3.0 y TypeScript**. El catálogo científico ya tiene suficiente estructura para una primera entrega offline. La incertidumbre principal está en la ruta que lleva una textura o un GLB desde el paquete Android hasta la GPU del teléfono. Conviene resolverla con la Tierra y la sonda COSMOS-01 antes de trasladar el resto de las escenas. El motor de Odyssey queda abierto hasta comparar tres versiones de la misma misión.

## 1. Estado del entorno

| Elemento | Resultado de la inspección | Consecuencia |
|---|---|---|
| Windows y terminal | Windows 11 según el entorno facilitado, compilación 26300. PowerShell 5.1.26100.9818 verificado. | Los comandos de este informe usan PowerShell 5.1 y los ejecutables `.cmd` de npm. |
| Node, npm y Git | Node 24.13.0, npm 11.6.2, Git 2.53.0.windows.1. | Se puede conservar esta línea base para la primera resolución de dependencias. |
| Codex y OpenSpec | Codex global 0.172.0. El ejecutable de la extensión visible en la sesión restringida devuelve 0.174.0-alpha.17. OpenSpec global 2.2.0 verificado por ruta absoluta. | Registrar qué ejecutable se usó si cambia el comportamiento entre terminal y editor. |
| Java | El entorno de ejecución de Android Studio incluye OpenJDK 21.0.8 en `C:\Program Files\Android\Android Studio\jbr\bin\java.exe`. | Respondió por ruta absoluta. La sesión de trabajo no resuelve `java` por nombre. |
| Android SDK y ADB | `%LOCALAPPDATA%\Android\Sdk` contiene la plataforma `android-36`, Build Tools 36.1.0 y ADB 1.0.41, revisión 36.0.2. | Ya hay ADB para inspeccionar el teléfono. Para compilar SDK 58 localmente falta, al menos, la plataforma 37. El build en la nube evita este requisito local. |
| Teléfono | Android físico disponible según el usuario. Modelo, API, RAM, GPU, controlador y autorización USB pendientes. | El rendimiento y la cobertura gráfica siguen abiertos. |
| Proyectos | La carpeta móvil estaba vacía. COSMOS Web estaba en `main`, revisión `cde2a98a8725`, con árbol de trabajo limpio al comprobarlo. La web publicada respondió a Playwright con el título «COSMOS — Beyond Earth». | Esta revisión identifica la procedencia del inventario. La visita en navegador solo comprobó la entrada web. |

## 2. Compatibilidad de tecnologías y versiones

El SDK 58 es estable. Expo documenta Android 7 o posterior, `compileSdkVersion 37` y `targetSdkVersion 36`. React Native 0.88.1 declara Node `^22.13.0 || ^24.3.0 || >=26.0.0`. **Node 24.13.0 satisface ese rango**, el del generador de Expo y el de EAS CLI. Node se usa para las herramientas del ordenador y del servidor de compilación. El teléfono ejecuta el bundle con el runtime de React Native. La instalación con este npm, el empaquetado de Metro y la compilación forman parte de la siguiente fase. [Matriz de Expo 58](https://docs.expo.dev/versions/v58.0.0/) · [React Native 0.88.1](https://github.com/facebook/react-native/blob/v0.88.1/packages/react-native/package.json) · [Generador de Expo](https://github.com/expo/expo/blob/main/packages/create-expo/package.json) · [EAS CLI](https://github.com/expo/eas-cli/blob/main/packages/eas-cli/package.json)

**Cómo leer la matriz.** «Sí» indica soporte documentado para la función básica en Android. «Candidata» indica que los requisitos declarados encajan y que el resultado conjunto depende de la prueba física. La columna APK describe una compilación de distribución con JavaScript y recursos embebidos. Las versiones proceden de la rama del SDK y de su plantilla. Al iniciar el proyecto se deben registrar las versiones efectivas del lockfile. [Paquetes del SDK 58](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json) · [Plantilla oficial](https://github.com/expo/expo/blob/sdk-58/templates/expo-template-default/package.json)

| Tecnología | Referencia para Android | Expo Go 58 | Development build | APK independiente |
|---|---|---|---|---|
| Expo, React Native y React | SDK 58.x, RN 0.88.1, React 19.3.0 | Sí, runtime fijado por Go | Sí | Sí |
| TypeScript | `~6.0.3` en la plantilla | Metro transforma el código | Igual | JavaScript embebido. Tipos comprobados antes del build |
| Expo Router | `~58.0.34` | Sí, rutas y navegación básica | Sí, también esquema propio | Sí, comprobar enlaces y botón Atrás |
| Three.js | `0.187.0` candidata de COSMOS Web | Candidata con el adaptador nativo y Expo GL | Candidata | Candidata |
| React Three Fiber Native | `@react-three/fiber@9.8.2`, entrada `/native` | Candidata con módulos Expo presentes | Candidata | Candidata |
| Expo GL | `~58.0.4` | Sí, GLView | Sí | Sí, capacidades concretas según GPU |
| React Native Skia | `@shopify/react-native-skia@2.14.0` | Sí, versión incorporada | Sí | Sí |
| Reanimated y Worklets | `4.7.1` y `0.13.0` | Sí, mantener la pareja | Sí | Sí |
| Gesture Handler | `~3.3.0` | Sí | Sí | Sí |
| Expo Audio | `~58.0.12` | Sí, reproducción básica | Sí, configuración nativa propia | Sí, clips locales |
| Expo Haptics | `~58.0.8` | Sí | Sí | Sí, la respuesta perceptible depende del dispositivo |
| EAS Build | Servicio remoto y EAS CLI | Fuera del runtime | Genera el cliente | Genera APK o AAB según perfil |

**Explorador 3D.** R3F 9.8.2 admite React `>=19 <19.4`, RN `>=0.78` y Three `>=0.156`. Su entrada nativa utiliza Expo GL y Expo Asset. Declarar los módulos utilizados y extender las extensiones de recursos de la configuración Metro de Expo con `glb`, conservando las existentes. La prueba decisiva es resolver un recurso empaquetado, decodificarlo y dibujarlo después de un arranque en frío. Three usa WebGL 2 y Expo GL documenta diferencias de implementación y de hardware. [Manifiesto de R3F 9.8.2](https://github.com/pmndrs/react-three-fiber/blob/v9.8.2/packages/fiber/package.json) · [Instalación nativa de R3F](https://r3f.docs.pmnd.rs/getting-started/installation) · [GLView de Expo](https://docs.expo.dev/versions/v58.0.0/sdk/gl-view/) · [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)

**Cuándo usar un binario propio.** Go sirve para navegación, gestos, audio básico y las primeras escenas con las versiones incorporadas. Hace falta compilar el cliente al añadir un módulo nativo ausente en Go, cambiar una versión nativa o verificar cambios de manifiesto, permisos, esquema de enlaces o un config plugin. Para audio de reproducción, configurar en el binario propio la desactivación del permiso de grabación y del servicio de reproducción en segundo plano si el diseño solo requiere sonido en primer plano. Los cambios de lógica TypeScript dentro del mismo runtime se pueden iterar con Metro. El APK de distribución permite probar el inicio offline real. [Expo Go para Android SDK 58](https://expo.dev/go?sdkVersion=58&platform=android&device=true) · [Development builds](https://docs.expo.dev/develop/development-builds/introduction/) · [Config plugin de Expo Audio](https://docs.expo.dev/versions/v58.0.0/sdk/audio/)

**Skia tiene dos líneas relevantes.** Expo 58 distribuye la 2.14.0 bajo el nombre `@shopify/react-native-skia`. La documentación principal del proyecto también presenta v3 con Graphite y Vulkan en Android. Para el prototipo en Go corresponde usar la documentación de v2. Evaluar v3 supondría una combinación distinta de paquete, backend y binario. [Skia en Expo](https://docs.expo.dev/versions/v58.0.0/sdk/skia/) · [Requisitos de Skia v2](https://wcandillon.github.io/react-native-skia/v2/docs/getting-started/installation/) · [Comparación de v2 y v3](https://github.com/wcandillon/react-native-skia#v3-and-v2)

## 3. Skills instaladas y recomendadas

Se leyeron el AGENTS.md global y las diez Skills indicadas. `mobile-development` y `creative-development` orientan el ciclo de vida móvil y la prueba de GPU. `frontend-design`, `ui-ux-design` y `frontend-development` sirven para conservar la identidad y reconocer dependencias del navegador. `software-testing`, `debugging` y `code-review` aportan el protocolo de evidencia y regresiones. `git-workflow` y `find-skills` cubren trazabilidad y procedencia. También existen Skills OpenSpec en el proyecto web, específicas de ese repositorio.

| Candidatura | Utilidad y procedencia | Decisión propuesta |
|---|---|---|
| `expo-dev-client` | Skill de Expo para clientes de desarrollo y distribución interna. El directorio mostraba unas 81 mil instalaciones. [Ficha](https://skills.sh/expo/skills/expo-dev-client) · [Catálogo oficial](https://docs.expo.dev/skills/) | Primera candidata si se quiere automatizar la preparación del cliente. |
| `react-native-best-practices` | Callstack Incubator, especializada en React Native y diagnóstico de rendimiento. Unas 34,8 mil instalaciones en el directorio. [Repositorio](https://github.com/callstackincubator/agent-skills) · [Ficha](https://skills.sh/callstackincubator/agent-skills/react-native-best-practices) | Útil al perfilar los prototipos. |
| `expo-examples` | Expo mantiene ejemplos de integración, incluidos Skia y Reanimated. [Guía oficial](https://docs.expo.dev/skills/) | Consultar el ejemplo que corresponda al SDK antes de añadir otra Skill. |
| Gráficos y videojuegos | Se encontró `mobile-animation-skia` de terceros y `develop-web-game` de OpenAI orientada al navegador. [Skill comunitaria de Skia](https://skills.sh/agents-inc/skills/mobile-animation-skia) · [Skill de juegos web](https://skills.sh/openai/skills/develop-web-game) | Para Odyssey recomiendo las Skills ya instaladas, los ejemplos de Skia v2 y la documentación de juegos Android. [Android Games](https://developer.android.com/games) |

Si más adelante se aprueban las dos primeras, los selectores son `npx.cmd skills add expo/skills --skill expo-dev-client` y `npx.cmd skills add callstackincubator/agent-skills --skill react-native-best-practices`. Son opciones independientes. Ninguna instalación forma parte de esta fase.

## 4. MCP disponibles y utilidad real

| MCP | Uso pertinente |
|---|---|
| Context7 | Consultado para Expo, R3F nativo y OpenSpec. Para Expo 58 y OpenSpec 2.2.0 devolvió documentación actual sin índice específico de esas versiones. Se contrastaron las versiones con la rama oficial del SDK y la ayuda del CLI local. |
| GitHub | Consultado en modo lectura para localizar el código oficial del generador. Sirve para contrastar etiquetas, manifiestos e incidencias reproducibles. |
| Playwright | Abrió la web publicada. Permite consultar el comportamiento de referencia y la accesibilidad web. Las pruebas táctiles nativas, TalkBack y la GPU se verifican en Android. |
| Blender | Disponible para inspeccionar escenas y producir atlas o variantes tras la aprobación. El inventario actual se obtuvo leyendo los GLB y los scripts, sin ejecutar Blender. |
| OpenAI Developer Docs | Disponible para integraciones de OpenAI. El diseño offline inicial no requiere una API de OpenAI. |

La sesión no expone un MCP de control del teléfono ni uno específico de EAS. ADB, el teléfono físico y EAS CLI cubren esos trabajos. La disponibilidad de un conector no acredita una sesión de Blender, una cuenta EAS autenticada o un dispositivo autorizado.

## 5. Arquitectura móvil propuesta

Mantener un repositorio móvil autónomo. En su raíz quedarían `docs/` y `openspec/`. La app Expo viviría en `mobile/`, con su propio `package.json`, lockfile y perfiles EAS. Esta disposición permite aprobar la primera especificación antes de ejecutar un generador que espera una carpeta de destino vacía. No hace falta un monorepo de paquetes ni una dependencia en tiempo de ejecución del directorio web.

| Área en `mobile/` | Responsabilidad |
|---|---|
| `src/app/` | Layout y rutas finas de Expo Router. El **Centro de expedición** abre las capacidades y recupera la última selección válida. **Configuración** y **Créditos** permanecen accesibles sin montar una escena. |
| `src/domain/` | Catálogo, unidades, referencias y operaciones científicas en TypeScript puro. **Laboratorio** consulta medidas, precisión y fuentes. **Comparador** opera sobre identidades y dimensiones compatibles. |
| `src/features/` | **Explorador** coordina ficha, controles y escena del cuerpo seleccionado. **Escáner orbital** activa capas de retícula, paralelos y señal ilustrativa. **Odyssey** posee misiones, reglas, controles y progreso. |
| `src/graphics/` | Cámara, materiales, resolución de recursos y liberación del contexto. El simulador de Odyssey recibe entrada y tiempo y produce estado de juego. Este límite permite comparar renderizadores con la misma misión. |
| `src/platform/`, `src/ui/` y `assets/` | Persistencia, audio, háptica, ciclo de vida, componentes accesibles, tokens, medios y créditos. Una tabla estática referencia cada archivo local por ID y conserva su atribución. |

Empaquetar catálogo, retratos, texturas ligeras, modelos, audio y avisos legales en la primera instalación. Guardar preferencias y progreso en almacenamiento local con versión de esquema, valores por defecto y recuperación ante un registro inválido. AsyncStorage es candidato suficiente para estos registros pequeños. Abrir enlaces a las fuentes es opcional y requiere conectividad. La ficha conserva organización, título, localizador y unidad para leerla en modo avión. [Recursos locales en Expo](https://docs.expo.dev/develop/user-interface/assets/) · [AsyncStorage en Expo](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/)

Montar una sola escena 3D activa, pausar simulación y audio al perder el foco y liberar recursos al salir. Ofrecer controles de giro y zoom accesibles además del gesto, tamaños de texto del sistema, movimiento reducido y una ficha con retrato cuando falle el contexto gráfico. El juego tiene un reloj propio y controles táctiles. El resto de la app funciona sin cargar su motor. La arquitectura inicial usa vistas nativas y servicios de dominio en el dispositivo, sin backend ni WebView.

## 6. Recursos reutilizables de COSMOS Web

Las rutas de esta sección son relativas a `C:\Users\deivi\Documents\COSMOS`. Se inspeccionaron fuentes y binarios originales del repositorio. El inventario excluye `dist` y `node_modules`. [Catálogo](../../COSMOS/src/data/catalog.ts) · [Pruebas de datos](../../COSMOS/tests/data/catalog.mjs) · [Procedencia terrestre](../../COSMOS/src/scenes/earth/assets/PROVENANCE.md) · [Procedencia del viaje](../../COSMOS/src/scenes/journey/assets/PROVENANCE.md) · [Créditos web](../../COSMOS/creditos.html)

| Recurso | Evidencia y tratamiento móvil |
|---|---|
| Catálogo | `src/data/catalog.ts` enumera 14 entradas. Incluye el Sol, ocho planetas, la Luna, Ceres, Plutón y dos regiones, el cinturón principal y el de Kuiper. `types.ts`, `units.ts`, `measurements.ts` y `sources.ts` conservan unidades originales, intervalos, precisión, referencias y estados de verificación. Portar como dominio local con sus ID estables. Verificar imports relativos terminados en `.js` bajo Metro y `Intl.NumberFormat('es')` en el teléfono. |
| Casos de prueba | `tests/data/catalog.mjs` ya cubre identidades, temperatura frente a amplitud térmica, unidades, años sin convención, datos ausentes y procedencia. Portar sus expectativas al runner móvil. Los recorridos Playwright existentes sirven de referencia de producto. |
| Modelos | La cabecera glTF identifica al exportador de Blender. `cosmos-01.glb` contiene 6 mallas, 6 materiales y 12 081 triángulos en 779 608 bytes. `breche-cinturon.glb` y `fragment-kuiper.glb` contienen 1 malla y 1 280 triángulos cada uno, en 32 032 y 32 036 bytes. Los tres carecen de imágenes y clips embebidos. Hay scripts generadores `scripts/sculpt-probe.py` y `scripts/sculpt-belt.py`. No se localizó un original `.blend` en los archivos de proyecto inspeccionados. |
| Superficies, retratos y pósteres | `src/scenes/earth/assets` incluye Tierra 2048/4096, nubes, óptica y pósteres. `src/scenes/journey/assets` contiene mapas interiores y exteriores, atlas solar, Luna, panorama galáctico y pósteres. `assets/lod` aporta 11 mapas de superficie ligeros y un panorama móvil. `src/features/journey/portraits` aporta 12 WebP, 1 118 746 bytes en conjunto. Empezar con el retrato y una textura ligera por cuerpo. Validar WebP por separado en el componente de imagen, en Skia y en el cargador GL que vaya a consumirlo. |
| Shaders y controles | `EarthAtmosphere.tsx`, `TerrestrialSurface.tsx` y `surfaceOptics.ts` contienen candidatos GLSL. Este último usa derivadas de pantalla. Medir primero una esfera con material sencillo y luego activar atmósfera, óptica y transparencias por separado. `features/journey/exploration.ts` aporta el concepto de pose e inspección. |
| Identidad visual | `src/styles/base.css` define Void `#05070D`, Deep Space `#101827`, Orbit `#4777FF`, Atmosphere `#63D8FF` y Starlight `#E8EDF5`. Portar los valores a tokens nativos y preservar Space Grotesk para lectura e IBM Plex Mono para magnitudes. Distribuir archivos de fuente adecuados para Android y sus avisos. También existen `src/ui/mission-icon.svg`, `star-field.svg` y `public/media/cosmos-social.jpg`. |
| Dependencias del navegador | `app/destinations.ts` usa el hash de la URL. `App.tsx` gestiona foco mediante `document`. `Scanner.tsx` y `Comparison.tsx` usan HTML y eventos DOM. `Ambience.tsx` sintetiza con Web Audio. `bodyPortraits.ts` utiliza `import.meta.glob` y las escenas resuelven URL de Vite. Reemplazar con Router, semántica y controles RN, un registro estático de assets y clips locales preparados para Expo Audio. El scroll cinematográfico, los selectores CSS y el montaje web del canvas requieren diseño nativo. |

**Atribuciones que viajan con el archivo.** Los dos `PROVENANCE.md`, `creditos.html` y `public/licenses/` son la base del manifiesto móvil. Solar System Scope/INOVE y el panorama ESO/S. Brunier constan bajo CC BY 4.0. Incluir autor, enlace de origen/licencia y modificaciones también en LOD, retratos, pósteres y futuros sprites derivados. Para NASA conservar la ficha y el crédito de cada recurso, incluidos Blue Marble, SVS/Ernie Wright, SDO/AIA, Dawn y New Horizons con sus colaboradores. Las fuentes tipográficas incluyen SIL OFL 1.1. No se encontró una licencia general en la raíz que cubra indiscriminadamente código, modelos y arte propio. Registrar titularidad y autorización de distribución de los recursos propios antes de publicar. [Texturas de INOVE](https://www.solarsystemscope.com/textures/) · [Condiciones de ESO](https://www.eso.org/public/outreach/copyright/) · [Política de medios de NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/)

## 7. Tres alternativas para COSMOS Odyssey

Estimación de ingeniería para **una persona con experiencia**, después del arranque técnico, con una misión de 60–90 segundos, una nave, un campo de obstáculos, una recogida, una colisión y reinicio. Incluye arte mínimo y una ronda de ajuste en el teléfono. La duración de la campaña y el coste de producción final quedan fuera de la estimación.

| Alternativa | Calidad visual y mecánica | Rendimiento que conviene medir | Dificultad y compatibilidad | Estimación |
|---|---|---|---|---|
| **2D con Skia v2** | Siluetas, trazos, partículas y lectura clara de trayectorias. Encaja con control en un plano. | Tiempo de dibujo según partículas, transparencias y área redibujada. | Baja–media. Skia 2.14 en Go, cliente propio y APK. | **4–7 días-persona** |
| **2.5D con Blender y Skia v2** | Sonda y rocas prerenderizadas en atlas, capas con paralaje y luz horneada. Los ángulos de giro dependen de las vistas producidas. | Memoria decodificada de atlas, carga inicial y solapamiento de capas. | Media. Blender se usa en producción artística. En el teléfono se dibujan sprites con Skia. | **7–12 días-persona** |
| **3D con R3F Native y Expo GL** | Cámara libre, volumen, iluminación dinámica y reutilización directa de geometría del explorador. | Fotogramas lentos, llamadas de dibujo, materiales, calentamiento y recuperación del contexto. | Alta. Los rangos de versiones encajan. El mismo ensayo debe pasar en el APK con la GPU objetivo. | **12–20 días-persona** |

Usar la misma semilla, trayectoria, densidad de obstáculos, controles y duración para comparar las tres. Registrar vídeo, claridad de la colisión, tiempos de fotograma, memoria y tamaño incremental del APK. El valor del 2.5D dependerá de cómo se lea la nave con pocos ángulos. El valor del 3D dependerá de cuánto aporte la cámara a la mecánica. **La elección del motor requiere estos resultados y aprobación.**

## 8. Estrategia de pruebas en Android

1. **Entorno y dispositivo.** Registrar modelo, API, RAM, GPU/controlador, resolución, frecuencia y perfil de compilación. Por USB, usar `& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices -l` cuando esté habilitada y autorizada la depuración. Expo Go por LAN sirve para el primer recorrido en el mismo segmento de red.
2. **Lógica y accesibilidad.** Ejecutar comprobación de tipos, pruebas de catálogo y simulación determinista. Usar Jest con `jest-expo` y React Native Testing Library para selección, estados vacíos, texto accesible y persistencia. Verificar en el teléfono TalkBack, fuente grande, movimiento reducido, botón Atrás y la alternativa al gesto de pinza. [Pruebas unitarias en Expo](https://docs.expo.dev/develop/unit-testing/)
3. **Integración gráfica.** En el cliente propio probar esfera, textura local, GLB, shader de atmósfera y vista alternativa. Repetir diez entradas y salidas, bloquear/desbloquear y enviar a segundo plano. Guardar errores con logcat. Una prueba de componentes por sí sola no ejercita la GPU.
4. **Distribución y offline.** Instalar el APK preview, cerrar Metro, activar modo avión **antes del primer arranque**, abrir las ocho áreas, reproducir audio local y completar la misión. Matar el proceso, reabrir y comprobar preferencias y progreso. Las fuentes externas deben indicar que requieren conexión. Automatizar recorridos nativos repetibles con Maestro sobre el binario propio. [Flujos E2E de Expo](https://docs.expo.dev/eas/workflows/examples/e2e-tests/)
5. **Presupuesto provisional.** En el teléfono de referencia y en compilación release, hacer tres recorridos de diez minutos con las mismas condiciones. Objetivo inicial de Odyssey y del explorador en calidad base: percentil 95 del tiempo entre fotogramas presentados ≤33,3 ms en cada recorrido. Registrar además PSS tras cada retorno al centro, tamaño del APK, arranque en frío y estado térmico. Para GL/Skia corroborar la presentación en la traza de Android con Perfetto cuando el dispositivo ofrezca esa pista. Los contadores JS por sí solos pueden ocultar esperas en GPU. [Trazas en Android](https://developer.android.com/topic/performance/tracing) · [Rendimiento de React Native](https://reactnative.dev/docs/performance)

## 9. Estrategia de generación del APK

| Perfil EAS propuesto | Configuración | Qué verifica |
|---|---|---|
| `development` | `developmentClient: true`, distribución interna, `expo-dev-client` incluido | Iteración con Metro, módulos nativos, gestos y diagnóstico. |
| `preview` | Distribución interna, `android.buildType: apk`, cliente de desarrollo desactivado | APK firmado instalable directamente, bundle y medios embebidos. Es el artefacto de aceptación offline. |
| `production` | AAB para Google Play. Un perfil explícito APK si se pide distribución directa final | Distribución y firma de la versión final según el canal escogido. |

Usar EAS remoto como primera vía desde Windows. Requiere cuenta, proyecto Expo enlazado, conectividad para subir el código y credenciales de firma. Acordar el identificador Android, conservar el mismo `applicationId` y firma para actualizaciones, e incrementar `versionCode`. Permitir que el titular gestione las credenciales en EAS y conservar su recuperación fuera del repositorio. Verificar el contenido que se sube y excluir recursos de trabajo ajenos al binario. El usuario final puede instalar el APK desde el enlace interno o por ADB. [APK en EAS](https://docs.expo.dev/build-reference/apk/) · [Contenido enviado al build](https://docs.expo.dev/build-reference/project-upload/) · [Perfiles de compilación](https://docs.expo.dev/build/eas-json/)

La alternativa es compilación local con Android Studio/Gradle una vez instalada la plataforma 37 y las herramientas requeridas por el proyecto generado. `expo run:android` sirve para iteración nativa local. Un APK release local requiere configurar la firma correspondiente. Expo distingue este flujo del comando `eas build --local`, cuya ejecución en Windows carece de soporte oficial. [Herramientas de desarrollo Expo](https://docs.expo.dev/develop/tools/) · [Límites de EAS local](https://docs.expo.dev/build-reference/local-builds/)

## 10. Plan OpenSpec y criterios de aceptación

Inicializar OpenSpec en la raíz móvil con el esquema `spec-driven`. Proponer `openspec/config.yaml` con contexto en español, Android físico, stack fijado, catálogo local, trazabilidad científica, accesibilidad y límites de esta fase. En las reglas de `proposal` pedir alcance y alternativas. En `specs`, escenarios observables. En `design`, dependencias nativas, estrategia offline y presupuestos medibles. En `tasks`, evidencia de aceptación y regresiones. Conservar los encabezados que reconoce el validador, por ejemplo `## ADDED Requirements`, `### Requirement:` y `#### Scenario:`, y la palabra normativa `SHALL` donde corresponda. [OpenSpec](https://openspec.dev/) · [Referencia CLI](https://github.com/Fission-AI/OpenSpec/blob/main/docs/cli.md)

| Fase y cambio propuesto | Criterio para cerrar la fase |
|---|---|
| **01 · Exploración técnica** | Informe con versiones, inventario, tres opciones, riesgos y ensayos pendientes. Autorización del usuario para pasar a implementación. |
| **02 · `bootstrap-android`** | Propuesta aprobada antes del scaffold. Lockfile reproducible con `npm ci`, tipos y diagnóstico de Expo revisados. El teléfono abre el centro en un development build y vuelve correctamente con Atrás. Registrar modelo y API. |
| **03 · `port-scientific-catalog`** | 14 ID únicos y dos regiones. Las referencias resuelven localmente. Pruebas conservan intervalos, unidades, precisión, períodos pendientes y ausencia de datos. El centro abre una ficha y sus créditos en un APK iniciado en modo avión. |
| **04 · `probe-native-graphics`** | La Tierra muestra textura y atmósfera, la sonda carga desde el APK y el gesto de inspección responde. Diez ciclos de entrada/salida completados. Si se fuerza indisponibilidad de GL, se mantiene una ficha navegable. Guardar traza y tiempos para decidir el alcance del explorador. |
| **05 · `add-expedition-tools`** | Explorador, Laboratorio, Comparador y Escáner comparten los ID. Una comparación conserva unidades compatibles. El escáner distingue señal ilustrativa y medición. Configuración, Créditos, TalkBack y textos ampliados pasan su recorrido en modo avión. |
| **06 · `compare-odyssey-renderers`** | Tres versiones de la misión con el mismo protocolo físico. Una tabla recoge tiempos, memoria, tamaño, legibilidad y esfuerzo real, y explica las discrepancias. Decisión documentada y aprobada antes de ampliar el juego. |
| **07 · `build-odyssey-mission`** | En el motor aprobado se puede iniciar, controlar, colisionar, recoger, pausar y terminar la misión. Suspender la app congela el reloj y detiene el sonido. La reanudación conserva progreso válido tras cierre del proceso. |
| **08 · `package-offline-android`** | APK firmado, instalable y actualizable sobre la entrega anterior con datos preservados. Primer arranque offline, ocho áreas, regresiones, atribuciones y presupuesto de fotograma aceptados. Registrar hash SHA-256, versión y dispositivo del ensayo. |

Para cada cambio, crear propuesta, especificaciones delta, diseño y tareas en `openspec/changes/<cambio>/`. Antes de implementar, revisar los escenarios con el usuario. Al terminar, adjuntar resultados reales, validar el cambio en modo estricto y archivarlo para actualizar `openspec/specs/`. La validación estructural de OpenSpec y la validación del binario aportan evidencias distintas.

**Escenario de referencia para la fase 03.** Dado un APK preview recién instalado, con el teléfono en modo avión desde antes del primer arranque, cuando la persona abre la ficha de la Luna, entonces aparecen su retrato, el intervalo térmico con unidad y la atribución almacenada. Al cerrar el proceso y volver a abrir la ficha se conservan los mismos valores. Este escenario comprueba juntos el empaquetado de Metro, la lectura del catálogo y el formateo nativo.

## 11. Comandos recomendados para después de la aprobación

Los bloques son independientes y corresponden a momentos distintos. La ruta `mobile/` pertenece únicamente a la futura app. **Ninguno de estos comandos de inicialización, instalación o compilación se ejecutó en Phase 01.**

**Primero, propuesta de arranque.** `--tools none` permite empezar por CLI sin instalar Skills de agente. Si se aprueban las Skills oficiales de OpenSpec para Codex, la opción selectiva es `--tools codex --scope project`. El CLI local 2.2.0 reconoce estos parámetros.

```powershell
Set-Location 'C:\Users\deivi\Documents\COSMOS-Mobile'
$specCli = Join-Path $env:APPDATA 'npm\openspec.cmd'
& $specCli init --tools none --language es
& $specCli new change bootstrap-android
& $specCli status --change bootstrap-android
# Después de redactar proposal, specs, design y tasks
& $specCli validate bootstrap-android --strict
```

**Tras aprobar la propuesta, crear la app.** Inicializar el repositorio móvil vacío antes del generador evita el commit inicial automático de `create-expo-app`, que omite esa operación al detectar un árbol Git existente. Si ya hay un repositorio móvil, basta verificar su raíz. `--no-agents-md` preserva la decisión sobre instrucciones y Skills locales. [Comportamiento Git del generador](https://github.com/expo/expo/blob/main/packages/create-expo/src/utils/git.ts) · [Opciones del generador](https://github.com/expo/expo/blob/main/packages/create-expo/src/cli.ts)

```powershell
Set-Location 'C:\Users\deivi\Documents\COSMOS-Mobile'
git init
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar el repositorio móvil.' }
npx.cmd create-expo-app@latest mobile --template default@sdk-58 --no-install --no-agents-md
if ($LASTEXITCODE -ne 0) { throw 'Falló el generador de Expo.' }
Set-Location mobile
npm.cmd install
npx.cmd expo install --check
npx.cmd tsc --noEmit
npx.cmd expo-doctor
npx.cmd expo start --go
```

**Solo en el cambio gráfico aprobado**, ejecutar desde `mobile/`. La plantilla ya declara los paquetes comunes de navegación, gestos y animación. Añadir audio y háptica cuando una capacidad los consuma, y Skia al iniciar la comparación gráfica.

```powershell
npx.cmd expo install expo-gl expo-asset expo-file-system
npm.cmd install --save-exact three@0.187.0 @react-three/fiber@9.8.2
npm.cmd install --save-dev --save-exact @types/three@0.187.0
# En el cambio de sonido y respuesta háptica
npx.cmd expo install expo-audio expo-haptics
# En el prototipo 2D y 2.5D
npx.cmd expo install @shopify/react-native-skia
```

**Cuando se autorice la compilación remota**, ejecutar en una sesión PowerShell situada en `mobile/`. El flujo sin VCS de EAS permite compilar antes de autorizar un primer commit. Limitar la raíz de subida a la app funciona con la arquitectura propuesta, cuyos recursos están dentro de `mobile/`. Registrar la versión efectiva de EAS CLI y fijarla para builds reproducibles. Configurar los perfiles de la sección 9 antes de invocarlos. [Flujos de subida de EAS](https://docs.expo.dev/build-reference/project-upload/)

```powershell
$env:EAS_NO_VCS = '1'
$env:EAS_PROJECT_ROOT = (Get-Location).Path
npx.cmd expo install expo-dev-client
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest build:configure --platform android
npx.cmd eas-cli@latest build --platform android --profile development
# Tras instalar el development build en el teléfono
npx.cmd expo start --dev-client
# En otra terminal con la misma raíz y variables, para aceptación offline
npx.cmd eas-cli@latest build --platform android --profile preview
```

## 12. Riesgos y decisiones pendientes

| Riesgo | Acción que permite decidir |
|---|---|
| El hardware real o las funciones disponibles en Expo GL limitan el material de la Tierra o el cargador GLB. | Probar en orden esfera, mapa, GLB, shader y recuperación de contexto. Conservar el último caso que dibuja correctamente y el primer error. |
| El tamaño de descarga oculta el coste real en GPU. | Un mapa 4096 × 2048 a 4 bytes por píxel ocupa 32 MiB antes de mipmaps y copias adicionales. Empezar con LOD, cargar detalle por demanda y medir memoria tras salir. |
| Metro o el APK resuelven imágenes y modelos de forma distinta al navegador. | Usar referencias de archivo estáticas y verificar recursos en un APK recién instalado, con modo avión antes de abrir. |
| La apariencia de una escena o un escaneo se interpreta como observación científica. | Conservar fuentes y precisión en fichas. Identificar explícitamente escala artística, color realzado, intensidad relativa y partes reconstruidas. |
| Un derivado pierde la atribución del material original. | Asociar cada ID de asset con autor, fuente, licencia, transformaciones y crédito visible en el APK. Revisar también los fotogramas prerenderizados de Odyssey. |
| El dispositivo de referencia, la complejidad de misiones y la producción artística cambian coste y FPS. | Acordar el teléfono de referencia y el alcance de una misión antes de aceptar los presupuestos. Mantener abiertos calidad detallada, rendimiento de cada opción y motor final. |

La primera decisión solicitada es autorizar **la propuesta OpenSpec de arranque de Android**. La selección de motor, la publicación y la incorporación de nuevas Skills son decisiones posteriores.
