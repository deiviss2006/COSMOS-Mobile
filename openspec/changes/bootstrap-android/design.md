# Design

## Context

COSMOS-Mobile parte del [informe de Phase 01](../../../docs/phase-01-technical-exploration.md). El proyecto tiene un espacio de especificaciones y todavía carece de manifiesto Expo, lockfile móvil y binario Android. La [propuesta](proposal.md) establece cuatro capacidades de arranque. El teléfono físico está disponible según el titular. Su modelo, versión de Android y GPU se documentarán en la primera ejecución.

| Herramienta | Referencia detectada en Phase 01 |
|---|---|
| Terminal y herramientas locales | Windows 11, PowerShell 5.1, Node 24.13.0, npm 11.6.2, Git 2.53.0 y OpenSpec 2.2.0. |
| Java | OpenJDK 21.0.8 de Android Studio en `C:\Program Files\Android\Android Studio\jbr\bin\java.exe`. |
| ADB | ADB 1.0.41, revisión 36.0.2, en `C:\Users\deivi\AppData\Local\Android\Sdk\platform-tools\adb.exe`. |
| Android SDK | `C:\Users\deivi\AppData\Local\Android\Sdk` contiene la plataforma 36 y Build Tools 36.1.0. Expo 58 documenta Android 7+, compilación con API 37 y destino API 36. Un build local necesita completar las herramientas pedidas por Gradle. |

Usar rutas absolutas para Java y ADB. El bootstrap puede prepararse y probarse con Expo Go sin reinstalarlas ni modificar las variables globales de Windows. [Matriz de Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)

## Goals / Non-Goals

**Goals:** poder reproducir el entorno, identificar una instalación y distinguir fallos de código, empaquetado y dispositivo. Mantener corta la ruta entre un fallo observado en Android y la prueba que lo reproduce.

**Non-Goals:** el catálogo completo, las herramientas científicas, las escenas, las misiones, el almacenamiento de progreso y la publicación en una tienda pertenecen a fases posteriores. En la fase de especificación solo se crean documentos e integración de OpenSpec.

## Decisions

### Organización de la aplicación

Usar un proyecto Expo en `mobile/` y npm con un único lockfile ahí. La raíz conserva las decisiones del producto y sirve de raíz Git. Esta separación permite preparar OpenSpec antes del generador. Se descarta por ahora un workspace npm compartido con COSMOS Web porque introduciría una dependencia entre proyectos para instalar o empaquetar.

| Ruta propuesta | Responsabilidad y momento de creación |
|---|---|
| `mobile/src/app/` | Layout raíz de Expo Router, `index.tsx` para el Centro y `credits.tsx` para Créditos. Las rutas enlazan componentes y gestionan la pila nativa. Los tests viven fuera del árbol de rutas. |
| `mobile/src/features/expedition/`, `features/credits/` | Composición del centro y presentación de atribuciones del manifiesto. Son los primeros consumidores reales. |
| `mobile/src/ui/` y `src/design/` | Componentes accesibles de uso compartido cuando haya más de un consumidor. El sistema de diseño mantiene tokens de color, separación y tipografía. |
| `mobile/src/domain/science/` | Tipos, catálogo, unidades y referencias de procedencia en TypeScript puro. Se materializa en el cambio de catálogo. |
| `mobile/src/features/explorer/`, `features/laboratory/` | El Explorador coordinará pose y selección. El Laboratorio consultará magnitudes verificables. Comparador y Escáner tendrán módulos propios cuando se implementen. |
| `mobile/src/features/odyssey/` | Misiones, reglas de juego, estado y controles. El reloj y la entrada se pueden probar al margen del renderizador elegido. |
| `mobile/assets/` y `mobile/src/graphics/` | Los binarios y avisos viven en `assets/`. El manifiesto estático de recursos vive en `src/assets/`. `graphics/` será propietario de escenas, materiales y recursos GPU cuando comience la prueba gráfica. |
| `mobile/src/platform/` y `src/persistence/` | Servicios nativos por capacidad, por ejemplo ciclo de vida o háptica. Persistencia de ajustes/progreso con formato versionado y recuperación de registros inválidos al incorporar el primer dato persistente. |
| `mobile/tests/` | Pruebas automáticas del manifiesto, estados de error, semántica y navegación. El protocolo manual identifica dispositivo y binario. |

La dirección de dependencias va de rutas a funciones de producto y de estas al dominio o a los servicios que usan. Las operaciones científicas pueden ejecutarse en un test sin cargar React Native. Crear módulos al introducir su primer comportamiento. La fase inicial prescinde de directorios ficticios, contenedores de inyección, gestor global de estado y motor de juegos.

### Identidad, recursos y recuperación

Proponer nombre visible **COSMOS Mobile**, slug `cosmos-mobile`, esquema `cosmosmobile`, versión inicial `0.1.0`, `versionCode` 1 e identificador candidato `com.deiviss2006.cosmosmobile`. El titular confirma el identificador y la custodia de la firma antes de distribuir externamente. Definir un icono de lanzador, una imagen de arranque y una marca local de uso autorizado. La marca del centro y su crédito bastan para probar el empaquetado, sin copiar el catálogo.

Conservar Void `#05070D`, Deep Space `#101827`, Orbit `#4777FF`, Atmosphere `#63D8FF` y Starlight `#E8EDF5`. Space Grotesk e IBM Plex Mono se pueden incorporar como fuentes locales con OFL 1.1. Los estilos mantienen las fuentes del sistema como alternativa para que la carga no bloquee el acceso. Verificar contraste del texto, márgenes de sistema, acciones con área táctil de al menos 48 dp, fuente grande, movimiento reducido y foco en Android.

El manifiesto tipado mapea cada ID a una referencia estática de Metro, texto alternativo, titular, origen, licencia o autorización y cambios. El estado de error de imagen conserva los controles y genera un diagnóstico local con ID y causa. Para una excepción al renderizar una ruta usar el mecanismo de error de Expo Router con un mensaje en español y una acción para reintentar o volver a un destino válido. Los detalles técnicos permanecen en el diagnóstico de desarrollo. La entrada y los créditos no requieren red, autenticación ni WebView.

### Dependencias y criterios para fijarlas

| Grupo | Candidato y comprobación posterior |
|---|---|
| Plataforma | SDK 58.x con React Native 0.88.1, React 19.3.0, TypeScript `~6.0.3` y Expo Router `~58.0.34` como referencia. La plantilla conserva sus pares de navegación, safe areas y gestos. La versión efectiva se registra después de instalar y ejecutar `expo install --check` y Expo Doctor. |
| Cliente | `expo-dev-client ~58.0.22` para el cliente propio. Metro resuelve los recursos estáticos. Añadir `expo-asset` o `expo-font` como dependencia directa si el código los importa, utilizando `expo install`. |
| Calidad | Extender `expo/tsconfig.base` con `strict: true` y ejecutar `tsc --noEmit`. Usar ESLint 9 y la configuración plana de `eslint-config-expo ~58.0.4`. Configurar explícitamente al menos una regla como error, por ejemplo `no-debugger`. |
| Automatización | `jest-expo ~58.0.16`, Jest 30, `@types/jest` 30 y React Native Testing Library 14. Usar `test-renderer` 1.x según los pares de la versión de Testing Library. `expo-router/testing-library` permite probar las rutas de la app y las consultas accesibles. |
| Siguiente cambio | Three, R3F Native, Expo GL y sus pares entrarán en `validate-native-rendering`. Skia, audio, háptica y almacenamiento persistente se incorporarán cuando los necesite una capacidad aprobada. |

Mantener el Node 24.13.0 de referencia. React Native 0.88.1 acepta la rama 24 desde 24.3.0. Guardar el lockfile de npm, las versiones efectivas y la salida del diagnóstico. Una discrepancia se investiga identificando el primer paquete o módulo fallido. Si obliga a cambiar de línea de SDK o de plataforma, presentar el resultado y la alternativa antes de actualizar la especificación. [Plantilla de Expo](https://github.com/expo/expo/blob/sdk-58/templates/expo-template-default/package.json) · [Manifiesto del SDK](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json) · [React Native 0.88.1](https://github.com/facebook/react-native/blob/v0.88.1/packages/react-native/package.json) · [Pruebas de Expo](https://docs.expo.dev/develop/unit-testing/) · [Pruebas de Router](https://docs.expo.dev/router/reference/testing/) · [ESLint en Expo](https://docs.expo.dev/guides/using-eslint/)

### Comandos futuros para PowerShell 5.1

Estos bloques documentan la implementación que se someterá a aprobación. Ejecutar cada etapa por separado y resolver cualquier salida de error antes de avanzar.

**1. Comprobar el entorno y crear el proyecto tras la aprobación de implementación.** Verificar la raíz Git para impedir el commit inicial automático del generador. Con una instalación móvil previa, inspeccionar su estado antes de repetir el scaffold. [Código del generador de Expo](https://github.com/expo/expo/blob/main/packages/create-expo/src/utils/git.ts)

```powershell
Set-Location 'C:\Users\deivi\Documents\COSMOS-Mobile'
node --version
npm.cmd --version
& 'C:\Program Files\Android\Android Studio\jbr\bin\java.exe' --version
$adb = 'C:\Users\deivi\AppData\Local\Android\Sdk\platform-tools\adb.exe'
& $adb version
& $adb devices -l
if (-not (Test-Path -LiteralPath '.git')) {
    git init
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo inicializar Git en COSMOS-Mobile.' }
}
$repoRoot = git rev-parse --show-toplevel
if ($LASTEXITCODE -ne 0 -or ([IO.Path]::GetFullPath($repoRoot) -ne (Get-Location).Path)) {
    throw 'Verifica que COSMOS-Mobile sea la raíz Git antes de ejecutar el generador.'
}
$generatorVersion = npm.cmd view create-expo-app@latest version
if ($LASTEXITCODE -ne 0) { throw 'No se pudo resolver la versión del generador.' }
npx.cmd --yes "create-expo-app@$generatorVersion" mobile --template default@sdk-58 --no-install --no-agents-md
if ($LASTEXITCODE -ne 0) { throw 'Revisar la salida del generador antes de continuar.' }
Set-Location mobile
npm.cmd install
```

**2. Preparar las herramientas y sus comandos.** Dentro de `mobile/`, registrar la versión del generador, completar identidad, configuración, componentes y casos de prueba según las tareas. Configurar el preset plano de Expo en `eslint.config.js` y el modo estricto en `tsconfig.json`.

```powershell
npx.cmd expo install expo-dev-client
npm.cmd install --save-dev "eslint@^9.18.0" "eslint-config-expo@~58.0.4" "jest-expo@~58.0.16" "jest@30" "@types/jest@30" "@testing-library/react-native@14" "test-renderer@1"
npm.cmd pkg set "scripts.lint=expo lint" "scripts.typecheck=tsc --noEmit" "scripts.test=jest" "jest.preset=jest-expo"
npm.cmd ci
npx.cmd expo install --check
npx.cmd expo-doctor
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test -- --runInBand
git status --short
```

**3. Iterar en el teléfono.** Elegir una sesión por cliente. Expo Go compatible con SDK 58 y el teléfono en la misma LAN permiten recorrer el centro. El cliente propio debe estar instalado para la segunda línea.

```powershell
npx.cmd expo start --go
# En una sesión posterior con development build instalado
npx.cmd expo start --dev-client
```

**4. EAS y aceptación independiente.** Configurar en `mobile/eas.json` los perfiles `development` (cliente propio, distribución interna), `preview` (cliente desactivado, distribución interna, `android.buildType: apk`) y `production` (`android.buildType: app-bundle`). El perfil preview debe incluir JS y recursos en el APK. En Windows se propone EAS remoto para los builds cuando se autorice enviar el proyecto. Otra vía es Gradle local al completar la plataforma 37 y configurar la firma del APK release. Conservar el mismo identificador y firma cuando se ensayen actualizaciones. [Perfiles de EAS](https://docs.expo.dev/build/eas-json/) · [APK de distribución interna](https://docs.expo.dev/build-reference/apk/)

Los siguientes comandos de EAS requieren autorización posterior para el enlace a la cuenta y las compilaciones remotas. Desde `mobile/`, el modo sin VCS permite preparar un artefacto antes del primer commit. Revisar `.easignore`, identificar y registrar la versión de CLI, limitar la carpeta enviada a la app y mantener las credenciales fuera del control de versiones. [Contenido enviado al build](https://docs.expo.dev/build-reference/project-upload/)

```powershell
Set-Location 'C:\Users\deivi\Documents\COSMOS-Mobile\mobile'
$env:EAS_NO_VCS = '1'
$env:EAS_PROJECT_ROOT = (Get-Location).Path
$easVersion = npm.cmd view eas-cli@latest version
if ($LASTEXITCODE -ne 0) { throw 'No se pudo resolver la versión de EAS CLI.' }
npx.cmd --yes "eas-cli@$easVersion" login
npx.cmd --yes "eas-cli@$easVersion" build:configure --platform android
# Revisar el proyecto enlazado, el identificador, la firma y los tres perfiles antes de continuar
npx.cmd --yes "eas-cli@$easVersion" build --platform android --profile development
npx.cmd --yes "eas-cli@$easVersion" build --platform android --profile preview
```

**5. Ensayar el APK aprobado.** Descargar el artefacto preview como `cosmos-preview.apk` en la carpeta de descargas del equipo de pruebas. Usar un teléfono o instalación de prueba sin datos previos de ese paquete. Si existe una instalación que deba conservarse, usar otro dispositivo de prueba adecuado. Registrar modelo, API, versión, perfil y hash. Instalar, detener Metro, activar modo avión y desactivar Wi-Fi **antes de iniciar la app por primera vez**. Tras el recorrido, terminar el proceso y volver a abrir desde el lanzador.

```powershell
$adb = 'C:\Users\deivi\AppData\Local\Android\Sdk\platform-tools\adb.exe'
$apk = Join-Path $env:USERPROFILE 'Downloads\cosmos-preview.apk'
Get-FileHash -Algorithm SHA256 -LiteralPath $apk
& $adb shell getprop ro.product.model
& $adb shell getprop ro.build.version.sdk
& $adb install $apk
# Después del primer recorrido offline, si se conserva el identificador candidato
& $adb shell am force-stop com.deiviss2006.cosmosmobile
```

### Skills especializadas y siguiente cambio

Expo mantiene `expo-dev-client` para preparar y distribuir clientes propios y `expo-examples` para consultar integraciones concretas, incluida Skia. Callstack Incubator mantiene `react-native-best-practices` para detectar cuellos de botella y perfilar React Native. Se proponen como recursos de consulta. La integración Codex generada en esta fase corresponde exclusivamente al perfil core de OpenSpec. [Skills oficiales de Expo](https://docs.expo.dev/skills/) · [Skills de Callstack](https://github.com/callstackincubator/agent-skills)

El siguiente cambio propuesto lleva el nombre `validate-native-rendering`. El anexo define activos, criterios, instrumentos y evidencias antes de abrirlo. El ejercicio 3D del explorador y la comparación de motores para Odyssey responden a decisiones distintas. [Protocolo de validación gráfica](validate-native-rendering.md)

## Risks / Trade-offs

| Riesgo | Tratamiento |
|---|---|
| La matriz del SDK encaja, pero un paquete o renderer de pruebas falla al resolver sus pares. | Comparar manifiesto, lockfile y primer error. Ejecutar los controles de Expo y el test de rutas sobre el conjunto efectivo. |
| Go oculta una diferencia en permisos, firma, recursos o esquema de enlaces. | Usar el cliente propio para integración y el APK preview para el primer arranque offline. |
| Java y ADB existen, pero falta una plataforma local o el USB sigue sin autorización. | Invocar los ejecutables por ruta, registrar el estado de ADB y elegir una vía de compilación aprobada sin tocar el PATH global. |
| Un icono, fuente o imagen solo aparece porque estaba en caché o requiere derechos adicionales. | Probar con almacenamiento nuevo, documentar titularidad y mantener el texto disponible ante fallo de carga. |
| Un build remoto sube material innecesario o una credencial. | Limitar la raíz, revisar exclusiones y mantener claves de firma y tokens en el almacén autorizado. |
| La GPU o el controlador del teléfono limitan GL o dificultan las mediciones. | Ejecutar el anexo en un APK de distribución. Registrar métricas inaccesibles y conservar una alternativa textual. |
