# COSMOS Mobile

Aplicación Android nativa de COSMOS, en español y diseñada para funcionar sin red. La experiencia comparte navegación, preferencias de movimiento y una identidad visual espacial; no usa backend ni WebView.

## Módulos

- **Centro de expedición:** Tierra como instrumento orbital, telemetría y campo estelar.
- **Explorador:** carta orbital seleccionable, ficha enlazada al catálogo científico local y vista 3D R3F/Expo GL con rotación táctil, zoom por pellizco y diagnóstico visible del fallback 2D.
- **Laboratorio orbital:** comparación proporcional con magnitudes, precisión y fuentes; escáner tridimensional con retícula esférica, paralelos, barrido luminoso y contraste explícitamente ilustrativo.
- **COSMOS Odyssey — Asteroid Run:** misión jugable con control táctil continuo y botones accesibles, asteroides, muestras, energía, integridad, dificultad, pausa, extracción y récord local.
- **Archivo:** Configuración, Créditos científicos y acceso a la sonda de renderizado.

La barra inferior mantiene seleccionados Centro, Explorador, Laboratorio, Odyssey o Archivo según la ruta activa. Configuración y Créditos están disponibles en todas las rutas desde Archivo. El stack nativo mantiene Atrás.

## Dominio científico y recursos

`src/domain/science/` contiene las 14 entradas adaptadas de COSMOS Web con IDs, definiciones, referencias, unidades, intervalos y estados de verificación. `src/assets/catalog.ts` registra la procedencia y las condiciones de uso de cada imagen; Créditos está disponible sin conexión. Los recursos empaquetados son copias móviles independientes: la aplicación no importa código, archivos ni paquetes desde el repositorio hermano `COSMOS`.

Las imágenes de los planetas interiores y exteriores atribuyen a Solar System Scope / INOVE bajo CC BY 4.0; los mapas NASA de Tierra, Luna, Ceres y Plutón conservan la atribución y las transformaciones documentadas en el manifiesto. Los GLB del repositorio web no se empaquetan: la documentación de procedencia consultada no identifica individualmente esos modelos. La sonda 3D usa geometría procedural y conserva el renderer nativo como alternativa.

## Motor de Asteroid Run

La simulación determinista está separada de `features/odyssey/Odyssey.tsx` en `features/odyssey/simulation.ts`. Sus pasos temporales están acotados, acepta semillas e input controlables y resuelve colisiones, muestras, recursos, puntos y extracción sin depender de React Native, reloj real o GPU. Al perder foco o pasar la app a segundo plano la misión se pausa y solo se reanuda mediante una acción explícita.

El récord versionado se guarda en AsyncStorage local. Los registros inválidos se recuperan como estado inicial con aviso visible; los errores reales de lectura o escritura también se muestran en pantalla. El registro no contiene datos personales ni requiere red.

## Prototipos gráficos y límites de aceptación

La ruta **Archivo → Sonda de renderizado** presenta el mismo escenario de semilla fija con renderer nativo, Skia 2.14.0 y R3F 9.8.2 / Three.js 0.187.0 sobre Expo GL `~58.0.4`. Skia y R3F son candidatos experimentales; la partida usa actualmente vistas nativas y la selección definitiva del renderer permanece pendiente.

`npx expo export --platform android` comprueba el empaquetado JavaScript y la resolución de módulos. No acredita compilación nativa, creación o recuperación de contexto GL, carga GPU, consumo de memoria, TalkBack ni tiempos de fotograma. La comparación física en Android y la selección final del motor siguen pendientes porque esta jornada no dispone de ADB/dispositivo. No se declaran realizadas pruebas físicas.

Las texturas, órbitas, retículas, barridos, partículas y capas tonales del escáner son visuales; solo los valores del catálogo se presentan como magnitudes científicas. El barrido y el movimiento decorativo respetan la preferencia de movimiento reducido, mientras la simulación y sus controles siguen activos.

La Tierra carga el atlas equirectangular empaquetado mediante `expo-asset` y R3F Native `TextureLoader`, lo asigna a una esfera UV opaca con `MeshBasicMaterial` y espacio de color sRGB. Durante la comprobación inicial, no se dibuja el retrato 2D detrás del Canvas. El fallback solo aparece mientras se carga la textura o si falla su decodificación o el contexto; la etiqueta de estado distingue esas condiciones de `3D ACTIVO`. El renderer R3F instalado adapta `TextureLoader` a URIs locales de Expo y crea una textura de datos para Expo GL.

El escáner es parte del grupo transformado de la esfera, por lo que su retícula y barrido siguen rotación y escala. Las capas atmosféricas y superficies adicionales siguen siendo ilustrativas. La suite Jest simula Expo Asset, Three.js y GL; comprueba el estado y la alternativa, no la carga GPU ni la apariencia real. El problema visual reportado en Expo Go todavía requiere confirmación física después de este cambio; no se declara resuelto hasta esa comprobación.

## Última validación automatizada

- `npm run lint` y `npm run typecheck`: correctos.
- `npm test -- --runInBand`: 15 suites y 41 pruebas correctas.
- `npx expo install --check`: dependencias compatibles.
- `npx expo-doctor`: 20/20 comprobaciones correctas.
- `npx expo export --platform android`: exportación local correcta; bundle Android de 6.1 MB.

La exportación no es un build nativo ni remoto. Las comprobaciones físicas de Android, TalkBack, rendimiento gráfico y aceptación del renderer continúan pendientes.

## Requisitos y comprobaciones

- Node 24.13.0 y npm.
- Expo SDK 58, React Native 0.88.1, React 19.3.0, TypeScript ~6.0.3 y Expo Router ~58.0.34. Las versiones efectivas están fijadas en `package-lock.json`.
- Las sondas Skia/R3F requieren un development build con sus módulos nativos para comprobar el render real.

En PowerShell:

```powershell
npm.cmd ci
npx.cmd expo install --check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test -- --runInBand
npx.cmd expo-doctor
npx.cmd expo export --platform android
```

La exportación es local y escribe en `dist/`; no es un build remoto de EAS.

## Organización

| Ruta | Responsabilidad |
|---|---|
| `src/app/` | Rutas Expo Router y layout compartido. |
| `src/features/` | Centro, Explorador, Laboratorio, Odyssey, Archivo, Configuración y sondas gráficas. |
| `src/domain/science/` | Catálogo y operaciones científicas TypeScript puro. |
| `src/design/` | Tokens visuales compartidos. |
| `src/assets/` | Manifiesto de recursos, procedencia y diagnósticos locales. |
| `assets/planets/` | Texturas científicas locales con créditos. |
| `tests/` | Pruebas de navegación, accesibilidad, datos, persistencia, recursos y simulación. |

El mock de Reanimated de Jest también se asigna a la ruta `/mock` que consulta Expo Router. Skia y R3F se mockean en Jest porque sus módulos ESM/native necesitan un runtime gráfico; el export local valida la resolución real del bundle. Los mocks no cambian la aplicación ni sustituyen aceptación física.
