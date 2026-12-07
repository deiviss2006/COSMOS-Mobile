# COSMOS Mobile

Aplicación Android nativa de COSMOS: centro de expedición y créditos, pensada para funcionar sin conexión, sin backend ni WebView. Base técnica del cambio OpenSpec `bootstrap-android`.

## Requisitos

- Node 24.13.0 (React Native 0.88.1 acepta la rama 24 desde 24.3.0) y npm.
- Expo SDK 58, React Native 0.88.1, React 19.3.0, TypeScript ~6.0.3 y Expo Router ~58.0.34. Las versiones efectivas las fija `package-lock.json`.
- En PowerShell 5.1 usa `npm.cmd` y `npx.cmd`.

## Instalación

```powershell
npm.cmd ci
npx.cmd expo install --check
npx.cmd expo-doctor
```

## Comprobaciones de calidad

Cada comando comunica su resultado con el código de salida.

```powershell
npm.cmd run lint        # ESLint plano de Expo
npm.cmd run typecheck   # TypeScript estricto (tsc --noEmit)
npm.cmd test            # Jest (preset jest-expo) y React Native Testing Library
```

## Ejecución

```powershell
npx.cmd expo start --go          # Expo Go compatible con SDK 58
npx.cmd expo start --dev-client  # development build propio (perfil development de EAS)
```

Los perfiles `development`, `preview` (APK interno autónomo) y `production` (AAB) están en `eas.json`. Las credenciales y los almacenes de firma no se versionan.

## Organización

| Ruta | Responsabilidad |
|---|---|
| `src/app/` | Rutas de Expo Router. Delegan en `features/` y no contienen tests. |
| `src/features/` | Composición del Centro de expedición y de los Créditos. |
| `src/design/` | Tokens de color y estilos compartidos. |
| `src/assets/` | Manifiesto de recursos con procedencia (`catalog.ts`) y diagnóstico local (`diagnostics.ts`). |
| `assets/` | Binarios: icono, retrato de la Tierra e insignia de misión. |
| `tests/` | Pruebas de navegación, errores, recursos y créditos. |

## Recursos y atribución

Cada recurso empaquetado declara en `src/assets/catalog.ts` su ID, texto alternativo, titular, origen, condiciones de uso y modificaciones. La pantalla Créditos los muestra sin conexión.