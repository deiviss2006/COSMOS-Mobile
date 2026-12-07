# Design

## Context

See `proposal.md` for the product motivation. The current app uses Expo SDK 58, React Native 0.88.1, Expo Router, strict TypeScript and Reanimated 4.7.1. The center is already modular, but the visual composition is centered and repetitive, and the `SpaceBackground`/`OrbitalSystem` animations expose a mismatch between the Jest mock and the Reanimated API.

The existing Earth WebP, mission icon, typography packages and `theme.ts` are sufficient for this phase. No 3D scene or network resource is required.

## Goals / Non-Goals

**Goals:**

- Establish reusable design tokens and instrument frames that reduce duplicated visual values.
- Make the Earth and mission context the dominant visual hierarchy with an asymmetric, cinematic composition.
- Keep all center behavior offline, accessible and native to Expo Router.
- Add test coverage that proves visual semantics and navigation remain available during resource or Reanimated failures.

**Non-Goals:**

- 3D planetary rendering, the scientific catalog, orbital laboratory, Odyssey, persistence or native game services.
- A bottom navigation shell with destinations that do not yet exist.
- New visual assets unless the existing Earth, icon and typography prove insufficient during implementation.

## Decisions

### Composition

Reorganize `Center.tsx` into a small set of presentational sections: masthead, mission status, Earth instrument, contextual mission block and implemented destination actions. Use `ScrollView` and safe-area handling so large text and Android back navigation remain usable.

Keep the Earth in a large central instrument, but avoid generic card grids. Preserve the existing 2D/local asset as the fallback and do not introduce a 3D dependency without a separate rendering approval.

### Shared theme

Extend `src/design/theme.ts` only with semantic styles and tokens that already have multiple consumers or clear phase-one reuse. Keep palette values, font families, spacing and status states centralized.

Prefer native `View`, `Text`, `Pressable`, `Image` and `StyleSheet` primitives. Reanimated remains limited to intentional orbit and atmosphere effects; no animation should control whether content can be reached.

### Navigation

The center keeps the existing route to `/credits`. It SHALL not render placeholder buttons or labels for Explorer, Laboratory or Odyssey. A later route can replace those reservations once implemented.

Keep Expo Router's native stack behavior. The app layout will preserve the center without a custom header and use a concise native header for Credits.

### Reanimated and reduced motion

Continue using Reanimated for worklet-backed visual effects, with `ReduceMotion.System` on repeat and timing calls. Animations use `cancelAnimation` in component cleanup.

The Jest mock SHALL provide the Reanimated exports used by the app and SHALL exercise shared values and animated styles deterministically. Tests do not need to prove frame rendering, only that components render and interactions remain accessible under the mock.

Orbit and star layers also observe route focus and `AppState`. They cancel their loops when Credits takes focus or the app leaves the foreground, and resume from a clean animation when active again. `useReducedMotion` prevents decorative loops from starting; Reanimated's system setting remains configured on each timing animation.

### Rendering technology

Use the existing Earth WebP as the focal image, layered with native orbital geometry, calibration marks, nebula shapes and text instruments. Reanimated 4.7.1 supplies the low-frequency star drift and orbital rotation already supported by the project.

Skia was evaluated but is not added for this screen: the primary visual is an authored local bitmap, and native views plus the existing animation runtime provide the needed depth and movement without a shader or bespoke drawing workload. Adding Skia would introduce a native dependency and development-build requirement without a demonstrated improvement to this composition. Revisit it in the separately scoped Odyssey rendering spike, where a 2D game loop or particle renderer can be compared on device.

### Alternative and error behavior

The existing `Portrait` resource recovery remains authoritative. Unknown IDs and decode errors log local diagnostics with ID and cause, without system paths or network information.

The center SHALL remain rendered after an Earth resource failure. Route-level errors retain the existing Spanish fallback and return action.

### Validation

Automated validation includes `npm run lint`, `npm run typecheck`, `npm test -- --runInBand` and `npx expo-doctor`. A physical-Android pass is separate and remains pending until a development or preview build is available.

Jest covers the reduced-motion content path and keeps the mission copy inside a scroll container, but it cannot reproduce Android's system font-scale layout or TalkBack focus behavior. UI acceptance must inspect the center at a medium-density reference size and an enlarged font setting on a phone. The app declares Android only, so Expo Web is not an available visual-preview path. Visual motion and 60 FPS will not be claimed without Android traces or comparable evidence.

## Risks / Trade-offs

- [Risk] An over-animated background competes with the Earth or causes battery overhead → Mitigation: small star/atmosphere layers, cancel on unmount/background where supported, and no animation as an interaction dependency.
- [Risk] Reanimated behavior differs in Jest and Android → Mitigation: keep exported mock APIs aligned and reserve physical validation for native rendering.
- [Risk] A larger Earth instrument pushes controls below the fold → Mitigation: use safe-area-aware scroll, a bounded instrument height and 48 dp minimum touch areas.
- [Risk] Space Grotesk or IBM Plex Mono fails to load → Mitigation: retain system font fallbacks and never block initial content on font readiness.
- [Risk] The center appears too similar to a dashboard → Mitigation: asymmetric editorial layout, scientific instrumentation and mission prose rather than repeated cards.

## Migration Plan

No migration or data state is involved. The implementation replaces the center composition incrementally and preserves the existing `/credits` route and resource manifest.

Rollback is by restoring the existing `Center.tsx`, `theme.ts`, UI components and tests as a coherent file set. No persistent or remote state is introduced.

## Validation Evidence

Automated checks on 2026-12-07:

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm test -- --runInBand` — 7 suites and 17 tests passed.
- `npx expo-doctor` — 20/20 checks passed.
- `npx expo export --platform android` — Android JS bundle and 48 assets exported successfully; the bundle was 3.8 MB. This is not an APK or a physical-device test.

The local ADB server started successfully, but `adb devices -l` listed no attached device. Expo Web preview is not supported by the app's Android-only platform declaration. Therefore APK offline launch, enlarged-font/TalkBack behavior, on-device appearance, memory and frame-time checks remain pending.
