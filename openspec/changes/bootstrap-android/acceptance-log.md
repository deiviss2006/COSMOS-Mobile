# Registro de aceptación: bootstrap-android

Evidencia pegada por el titular desde su equipo (Windows 11, PowerShell 5.1). Fecha de los ensayos: 2026-12-07.
Solo se registran resultados observados. Las tareas sin evidencia siguen abiertas.

## Entorno

Node v24.13.0, npm 11.6.2, Git 2.53.0.windows.1, OpenSpec 2.2.0.

## Grupo 1: base reproducible

- 1.1: raíz Git `C:/Users/deivi/Documents/COSMOS-Mobile`, rama `main` sin commits, índice vacío (`?? .agents/ docs/ mobile/ openspec/`). Un único `mobile/app.json`.
- 1.2: versiones efectivas: expo 58.1.1 (`sdkVersion` 58.0.0), react-native 0.88.1, react 19.3.0, expo-router 58.0.34, typescript 6.0.3, jest 30.5.2, jest-expo 58.0.16, eslint 9.39.5. `npm ci` en copia limpia: código 0, 1342 paquetes. SHA-256 de `package-lock.json` antes y después: `D9D3CAF95CF9305202CD2878CADD97B9EDC1B28C2EAE15D9D67CECDDF7A35075` (iguales). El lockfile cambió respecto de `DD7EEB5E…DA977` al añadir `expo-dev-client`. 22 vulnerabilidades moderate transitivas, sin `audit fix`.
- 1.3: `expo install --check`: «Dependencies are up to date». `expo-doctor` 1.21.9: 20/20 comprobaciones, también tras instalar `expo-dev-client`.
- 1.4: `git check-ignore -v` confirma excluidos `node_modules/`, `.expo/`, `/android`, `/ios` y `*.jks`. Se añadieron `credentials.json` y `*.keystore`, también confirmados. `app.json`, `eas.json`, `eslint.config.js`, `package.json` y `package-lock.json` figuran como no rastreados y `check-ignore` termina con código 1 (ninguno ignorado).

## Grupo 2: calidad

- 2.1: comandos `lint` (expo lint), `typecheck` (`tsc --noEmit`) y `test` (jest, preset `jest-expo`). Base íntegra: los tres con código 0, 4 suites y 11 pruebas. Los tipos de Jest se cargan con `tests/jest-types.d.ts` porque `expo/tsconfig.base` limita los tipos visibles (antes, `typecheck` fallaba con 52 errores solo en tests).
- 2.2: en copia temporal con `node_modules` enlazado: `debugger;` hace fallar `expo lint` (código 1, `no-debugger`, `1:23`); `const n: number = 'texto'` hace fallar `tsc` (código 2, `TS2322` en `src/zz_tipos.ts`). Base íntegra con código 0 en los tres comandos.
- 2.3: `src/app/` contiene `_layout.tsx`, `index.tsx` y `credits.tsx`. `index.tsx` y `credits.tsx` reexportan sus componentes desde `features/`. No hay tests dentro de `src/app/`. Comandos y organización documentados en `mobile/README.md`.

## Grupo 3: entrada y recuperación

- 3.1 (parcial): `expo config --type public`: `COSMOS Mobile`, slug `cosmos-mobile`, versión `0.1.0`, esquema `cosmosmobile`, paquete `com.deiviss2006.cosmosmobile`, `versionCode` 1, icono `./assets/icon.png`, splash `#05070D`. Falta lanzador en teléfono.
- 3.3: `tests/credits-error.test.tsx` induce una excepción en Créditos; aparece «No se pudieron abrir los créditos.» y «Volver al centro» regresa a `/`.

## Grupo 4: recursos y atribución

- 4.1: `tests/resources.test.tsx` y `tests/credits.test.tsx` verifican procedencia completa, ausencia de caracteres corruptos y lectura local de autor, origen y condiciones. Pendiente: confirmación de titularidad y autorización de distribución de la insignia.
- 4.2: ID desconocido y fallo de decodificación muestran la alternativa textual, mantienen «Créditos» y registran `unknown-id` o `decode` con el ID, sin rutas. Con la alternativa vaciada en la copia temporal, Jest sale con código 1 y fallan 3 pruebas.
- 4.3: tras el ensayo no quedan `zz_*` (`Test-Path`: False, False), `Center.tsx` conserva el original, lint, typecheck y Jest con código 0 (4 suites, 11 pruebas) y `node_modules` intacto.

## Pendiente

3.1 (lanzador), 3.2 (Atrás físico), 3.4 (TalkBack, fuente máxima, movimiento reducido) y todo el grupo 5.
## Grupo 5: distribución

- 5.1: `eas.json` define `development` (`developmentClient: true`, `distribution: internal`), `preview` (`developmentClient: false`, `distribution: internal`, `buildType: apk`) y `production` (`distribution: store`, `buildType: app-bundle`), con `cli.appVersionSource: local`. `eas config` resuelve los tres perfiles con `credentialsSource: remote` (la firma la gestiona EAS). Identidad efectiva: `name: COSMOS Mobile`, `slug: cosmos-mobile`, `scheme: cosmosmobile`, `android.package: com.deiviss2006.cosmosmobile`, `versionCode: 1`, `owner: deiviss2006`, proyecto EAS `@deiviss2006/cosmos-mobile` (ID `e8a97fe4-dd76-4562-8047-bd7f8652c921`). `git status` no muestra credenciales ni almacenes de firma.
- Incidencia: un primer `eas init --id` contra un proyecto remoto llamado `samuel` sobrescribió `slug` en `app.json`. Se restauró `cosmos-mobile` y se creó un proyecto nuevo con ese slug. El proyecto `samuel` queda sin uso.