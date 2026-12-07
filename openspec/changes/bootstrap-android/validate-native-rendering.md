# Alcance propuesto para `validate-native-rendering`

**Estado:** ensayo futuro en Android físico. Depende de un APK preview del bootstrap que ya supere el arranque offline. Este documento acota el siguiente cambio y permite estimarlo antes de abrir su propuesta. Sus resultados están pendientes.

## Pregunta y equipo de referencia

¿Puede el APK dibujar la Tierra y COSMOS-01 a partir de archivos locales, responder al tacto y liberar su escena al salir? Registrar modelo, API, RAM, GPU/controlador si es accesible, resolución y frecuencia de pantalla, estado térmico, modo de energía, versiones exactas de Expo/Three/R3F, perfil, versión y SHA-256 del APK. Si un contador no está disponible, dejar constancia del instrumento y de la limitación.

La candidatura inicial combina `three@0.187.0`, `@react-three/fiber@9.8.2` mediante `/native`, Expo GL y Expo Asset en la versión resuelta por el SDK. Probar las extensiones de Metro conservando los valores por defecto. Elegir una textura terrestre ligera con procedencia y la sonda `cosmos-01.glb`. Verificar los hashes de los archivos que se empaqueten. Conservar los originales web en lectura. [Instalación nativa de R3F](https://r3f.docs.pmnd.rs/getting-started/installation) · [Expo GL](https://docs.expo.dev/versions/v58.0.0/sdk/gl-view/)

## Protocolo y evidencia

| Ensayo | Procedimiento reproducible | Criterio y evidencia |
|---|---|---|
| Contexto, textura y material | Primero dibujar una esfera con un material simple. Añadir la textura terrestre de 2048 px, una luz direccional fija y, por último, el material de atmósfera cuando la base funcione. Capturar cámara y luz en posiciones repetibles. | En el APK se distinguen continentes, orientación y terminador. Un giro modifica la cara visible. El material compila y la fuente de luz afecta al lado previsto. Guardar una captura por etapa y el primer error si lo hay. |
| Sonda local | Resolver el ID de COSMOS-01 en el paquete y cargar su GLB. Observar desde dos ángulos bajo la misma luz. | Se reconoce la sonda con sus seis mallas y seis materiales esperados. Documentar geometrías resueltas, escala, orientación y cualquier sustitución de material. |
| Gestos y ciclo de vida | Hacer un arrastre horizontal y otro vertical sobre el objeto. En una pose identificable, enviar la app a segundo plano, bloquear/desbloquear y reanudar cinco veces. | La rotación sigue el gesto, termina al soltar y se puede reproducir con controles accesibles. Al reanudar se recupera una imagen válida y vuelve a responder al tacto. El bucle deja de enviar fotogramas mientras la escena está inactiva. |
| Primera apertura sin red | En una instalación preview con almacenamiento nuevo y Metro detenido, activar modo avión y desactivar Wi-Fi antes de la primera apertura. Entrar en cada escena. Repetir después de terminar el proceso. | Ambas escenas cargan sus archivos sin descargar recursos. Los créditos se pueden leer. Con un fallo inducido de carga o GL se puede volver al centro y consultar la alternativa textual. |
| Tiempos de presentación | Con el mismo APK de distribución, resolución y calidad base, ejecutar tres recorridos de diez minutos. Usar la misma secuencia y duración de cámara/gestos, registrar calentamiento por separado y conservar la traza Android/Perfetto y la pista de presentación disponible. | Calcular mediana, p95 y máximos del intervalo entre fotogramas **presentados** por recorrido durante movimiento continuo. Presupuesto propuesto en Phase 01: p95 ≤33,3 ms en cada recorrido. Si solo se consigue tiempo JS, el presupuesto de presentación queda sin verificar. |
| Memoria y desmontaje | Registrar PSS en MiB en el centro, tras calentar la escena, tras el primer retorno y tras diez ciclos idénticos de entrar/salir. Tomar muestras tras el mismo periodo de reposo. Registrar conteos de geometrías, texturas, suscripciones y bucles que posee la escena en cada retorno. | Tras cada salida dejan de activarse sus callbacks. Los contadores de recursos propios regresan al nivel de reposo tras el calentamiento, descontando únicamente cachés identificadas con propietario y límite. Adjuntar serie PSS y diferencias. Un aumento sostenido entre ciclos requiere repetir y explicar la retención antes de aceptar. |

Usar ADB por ruta absoluta. Ejemplo futuro para el paquete preview candidato, mientras el proceso está en ejecución. La línea de memoria informa PSS de proceso, que puede incluir cachés y memoria compartida. Interpretarla junto a los contadores de objetos y los callbacks. [Trazas Android](https://developer.android.com/topic/performance/tracing) · [Memoria de procesos con dumpsys](https://developer.android.com/tools/dumpsys#meminfo)

```powershell
$adb = 'C:\Users\deivi\AppData\Local\Android\Sdk\platform-tools\adb.exe'
& $adb devices -l
& $adb shell dumpsys meminfo com.deiviss2006.cosmosmobile
```

## Decisión posterior

Registrar para cada ensayo resultado, dispositivo, artefacto, captura/traza y pasos para repetirlo. Si falla, aislar la primera etapa problemática y volver a medir esa etapa en el mismo APK o documentar el nuevo hash. Un resultado favorable habilita decidir el alcance del **explorador científico**. Para Odyssey se compararán aparte una misión 2D con Skia, la misma misión 2.5D con arte de Blender y una versión 3D con R3F Native. Mantener dispositivo, semilla, controles, duración y densidad; medir tiempos, memoria, tamaño y legibilidad antes de proponer motor.
