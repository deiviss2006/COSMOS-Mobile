/* eslint-disable react/no-unknown-property -- R3F scene elements use Three.js properties. */
import { Canvas, Circle, Path, Rect, Skia } from '@shopify/react-native-skia';
import { Canvas as GLCanvas, useFrame } from '@react-three/fiber/native';
import { usePathname } from 'expo-router';
import { Component, useMemo, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Mesh } from 'three';

import { color, font, space, styles, typeScale } from '../../design/theme';
import { useMotionPreference } from '../../ui/MotionPreference';
import { useAnimationActive } from '../../ui/useAnimationActive';
import { createRun, startRun, tickRun, type AsteroidRunState } from '../odyssey/simulation';

type RendererMode = 'native' | 'skia' | 'r3f';

const probeWidth = 320;
const probeHeight = 240;
const starfield = [
  { x: 14, y: 20, radius: 2 },
  { x: 48, y: 34, radius: 1.5 },
  { x: 82, y: 16, radius: 2 },
  { x: 26, y: 70, radius: 1 },
  { x: 69, y: 83, radius: 1.5 },
  { x: 91, y: 56, radius: 1 },
];

function createProbeSnapshot(): AsteroidRunState {
  let state = startRun(createRun(0x2026));
  for (let frame = 0; frame < 360 && state.status === 'running'; frame += 1) {
    state = tickRun(state, {
      x: 0.5 + Math.sin(frame / 48) * 0.2,
      y: 0.74,
    }, 1 / 60);
  }
  return state;
}

function point(x: number, y: number) {
  return { x: (x * probeWidth), y: (y * probeHeight) };
}

function makeShipPath(state: AsteroidRunState) {
  const { x, y } = point(state.ship.x, state.ship.y);
  return Skia.Path.MakeFromSVGString(
    `M ${x} ${y - 14} L ${x - 9} ${y + 10} L ${x} ${y + 6} L ${x + 9} ${y + 10} Z`,
  );
}

function NativeProbe({ state }: { state: AsteroidRunState }) {
  return (
    <View accessibilityLabel="Renderizador nativo 2D, escenario de semilla fija" style={local.nativeScene}>
      {starfield.map((star, index) => (
        <View
          key={index}
          style={[
            local.nativeStar,
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.radius,
              height: star.radius,
              borderRadius: star.radius,
            },
          ]}
        />
      ))}
      {state.obstacles.map(obstacle => {
        const diameter = obstacle.radius * probeWidth * 2;
        return (
          <View
            key={obstacle.id}
            style={[
              local.nativeAsteroid,
              {
                left: `${obstacle.x * 100}%`,
                top: `${obstacle.y * 100}%`,
                width: diameter,
                height: diameter,
                borderRadius: diameter / 2,
                marginLeft: -diameter / 2,
                marginTop: -diameter / 2,
              },
            ]}
          />
        );
      })}
      {state.samplesInField.map(sample => (
        <View
          key={sample.id}
          style={[
            local.nativeSample,
            {
              left: `${sample.x * 100}%`,
              top: `${sample.y * 100}%`,
              marginLeft: -5,
              marginTop: -5,
            },
          ]}
        />
      ))}
      <View
        style={[
          local.nativeShip,
          {
            left: `${state.ship.x * 100}%`,
            top: `${state.ship.y * 100}%`,
          },
        ]}
      />
      <Text style={local.sceneCode}>MISMA SEMILLA / 0x2026</Text>
    </View>
  );
}

function SkiaProbe({ state }: { state: AsteroidRunState }) {
  const ship = useMemo(() => makeShipPath(state), [state]);
  return (
    <Canvas accessibilityLabel="Renderizador Skia 2D, escenario de semilla fija" style={local.canvas}>
      <Rect x={0} y={0} width={probeWidth} height={probeHeight} color="#050A13" />
      {starfield.map((star, index) => (
        <Circle
          key={`star-${index}`}
          cx={star.x * probeWidth / 100}
          cy={star.y * probeHeight / 100}
          r={star.radius}
          color="#CFEDFF"
        />
      ))}
      {state.obstacles.map(obstacle => (
        <Circle
          key={`rock-${obstacle.id}`}
          cx={obstacle.x * probeWidth}
          cy={obstacle.y * probeHeight}
          r={obstacle.radius * probeWidth}
          color="#A78B68"
        />
      ))}
      {state.samplesInField.map(sample => (
        <Circle
          key={`sample-${sample.id}`}
          cx={sample.x * probeWidth}
          cy={sample.y * probeHeight}
          r={6}
          color="#63D8FF"
        />
      ))}
      {ship && <Path path={ship} color="#D9F5FF" />}
    </Canvas>
  );
}

function R3FScene({
  state,
  active,
  reduceMotion,
}: {
  state: AsteroidRunState;
  active: boolean;
  reduceMotion: boolean;
}) {
  const ship = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (ship.current && active && !reduceMotion) {
      ship.current.rotation.y += delta * 0.32;
    }
  });

  return (
    <>
      <color attach="background" args={['#050A13']} />
      <ambientLight intensity={0.75} />
      <pointLight position={[0, 0, 4]} intensity={3} color="#A9E9FF" />
      <group>
        {starfield.map((star, index) => (
          <mesh key={`star-${index}`} position={[
            (star.x / 100 - 0.5) * 4.8,
            (0.5 - star.y / 100) * 3.6,
            -1,
          ]}>
            <sphereGeometry args={[star.radius / 95, 8, 8]} />
            <meshBasicMaterial color="#CFEDFF" />
          </mesh>
        ))}
        {state.obstacles.map(obstacle => (
          <mesh key={`rock-${obstacle.id}`} position={[
            (obstacle.x - 0.5) * 4.8,
            (0.5 - obstacle.y) * 3.6,
            0,
          ]}>
            <dodecahedronGeometry args={[obstacle.radius * 5, 0]} />
            <meshStandardMaterial color="#A78B68" roughness={0.82} />
          </mesh>
        ))}
        {state.samplesInField.map(sample => (
          <mesh key={`sample-${sample.id}`} position={[
            (sample.x - 0.5) * 4.8,
            (0.5 - sample.y) * 3.6,
            0,
          ]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#63D8FF" emissive="#276B8D" />
          </mesh>
        ))}
        <mesh
          ref={ship}
          position={[(state.ship.x - 0.5) * 4.8, (0.5 - state.ship.y) * 3.6, 0.3]}
        >
          <coneGeometry args={[0.16, 0.42, 3]} />
          <meshStandardMaterial color="#D9F5FF" emissive="#285773" roughness={0.48} />
        </mesh>
      </group>
    </>
  );
}

function R3FProbe({
  state,
  active,
  reduceMotion,
}: {
  state: AsteroidRunState;
  active: boolean;
  reduceMotion: boolean;
}) {
  return (
    <GLCanvas
      accessibilityLabel="Renderizador R3F con Expo GL, escenario de semilla fija"
      camera={{ position: [0, 0, 5], fov: 48 }}
      style={local.canvas}
    >
      <R3FScene state={state} active={active} reduceMotion={reduceMotion} />
    </GLCanvas>
  );
}

type BoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
};

class ProbeErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('[COSMOS sonda gráfica] El renderer falló; se conserva el fallback 2D.', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function RendererProbe() {
  const pathname = usePathname();
  const active = useAnimationActive(pathname === '/renderer-probe');
  const reduceMotion = useMotionPreference().shouldReduceMotion;
  const [mode, setMode] = useState<RendererMode>('native');
  const state = useMemo(() => createProbeSnapshot(), []);

  return (
    <View>
      <View style={local.titleBlock}>
        <Text style={styles.code}>PROTOTIPO / MOTOR GRÁFICO</Text>
        <Text accessibilityRole="header" style={styles.subtitle}>Sonda de renderizado</Text>
        <Text style={styles.body}>
          El mismo escenario determinista alimenta las tres alternativas. Esta sonda no certifica el contexto GL del dispositivo.
        </Text>
      </View>
      <View accessibilityRole="tablist" style={local.modes}>
        {([
          ['native', 'NATIVO 2D'],
          ['skia', 'SKIA 2.5D'],
          ['r3f', 'R3F / GL'],
        ] as const).map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: mode === id }}
            onPress={() => setMode(id)}
            style={[local.mode, mode === id && local.modeSelected]}
          >
            <Text style={[local.modeText, mode === id && local.modeTextSelected]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.codeMuted}>
        RENDERER ACTIVO / {mode === 'native' ? 'NATIVO 2D' : mode === 'skia' ? 'SKIA 2.5D' : 'R3F / GL'}
      </Text>
      <View style={local.frame}>
        <ProbeErrorBoundary
          key={mode}
          fallback={(
            <View style={local.nativeScene}>
              <Text style={local.fallbackTitle}>Renderer no disponible.</Text>
              <Text style={local.sceneCode}>ALTERNATIVA 2D CONSERVADA</Text>
              <View style={[local.nativeShip, { left: '50%', top: '58%' }]} />
            </View>
          )}
        >
          {mode === 'native' && <NativeProbe state={state} />}
          {mode === 'skia' && <SkiaProbe state={state} />}
          {mode === 'r3f' && (
            <R3FProbe state={state} active={active} reduceMotion={reduceMotion} />
          )}
        </ProbeErrorBoundary>
        <Text style={local.sceneCode}>SEMILLA / 0x2026 · {state.obstacles.length} OBSTÁCULOS</Text>
      </View>
      <View style={local.notice}>
        <Text style={styles.code}>VALIDACIÓN PENDIENTE</Text>
        <Text style={local.noticeText}>
          Renderizado nativo y métricas de fotogramas, memoria y ciclo de vida requieren Android físico. El renderer del juego permanece en la alternativa nativa hasta completar la comparación.
        </Text>
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  titleBlock: {
    gap: space.sm,
  },
  modes: {
    flexDirection: 'row',
    gap: space.xs,
  },
  mode: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderColor: color.line,
  },
  modeSelected: {
    borderBottomWidth: 2,
    borderColor: color.ice,
    backgroundColor: '#63D8FF0D',
  },
  modeText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
  },
  modeTextSelected: {
    color: color.ice,
  },
  frame: {
    width: '100%',
    minHeight: probeHeight + 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#58718C',
    backgroundColor: '#050A13',
  },
  canvas: {
    width: '100%',
    height: probeHeight,
  },
  nativeScene: {
    position: 'relative',
    width: '100%',
    height: probeHeight,
    overflow: 'hidden',
    backgroundColor: '#050A13',
  },
  nativeStar: {
    position: 'absolute',
    backgroundColor: '#CFEDFF',
  },
  nativeAsteroid: {
    position: 'absolute',
    backgroundColor: '#A78B68',
    borderWidth: 1,
    borderColor: '#D5B77E',
  },
  nativeSample: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderWidth: 1,
    borderColor: '#D7F9FF',
    backgroundColor: color.ice,
    transform: [{ rotate: '45deg' }],
  },
  nativeShip: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 24,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#D9F5FF',
    marginLeft: -9,
    marginTop: -12,
  },
  sceneCode: {
    color: '#A6C0DA',
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.7,
    paddingHorizontal: space.sm,
    paddingVertical: 5,
  },
  notice: {
    gap: space.xs,
    padding: space.md,
    borderLeftWidth: 2,
    borderLeftColor: color.warning,
    backgroundColor: '#0A1220',
  },
  noticeText: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
    lineHeight: 19,
  },
  fallbackTitle: {
    color: color.warning,
    fontFamily: font.medium,
    fontSize: typeScale.body,
    textAlign: 'center',
    marginTop: space.xl,
  },
});
