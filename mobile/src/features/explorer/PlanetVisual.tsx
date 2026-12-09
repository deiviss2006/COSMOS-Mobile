import { useAppPreferences } from "../../ui/AppPreferences";
import { getGraphicsProfile } from "../../design/graphicsProfiles";


/* eslint-disable react/no-unknown-property -- R3F scene elements use Three.js properties. */

import {
  Canvas,
  useFrame,
} from '@react-three/fiber/native';

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
  type RefObject,
} from 'react';

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';

import {
  DoubleSide,
  FrontSide,
  Group,
  Texture,
} from 'three';

import {
  color,
  font,
} from '../../design/theme';

import type {
  CatalogEntry,
} from '../../domain/science';

import {
  resourceById,
  textureByBodyId,
} from '../../assets/catalog';

import {
  reportResourceFailure,
} from '../../assets/diagnostics';

import {
  getPlanetPortrait,
} from '../../assets/portraits';

import {
  useMotionPreference,
} from '../../ui/MotionPreference';

import type {
  ScanLayer,
} from '../laboratory/OrbitalScanner';

import {
  loadPlanetTexture,
} from './loadPlanetTexture';

import {
  OrbitalScanEffects,
} from './OrbitalScanEffects';

import {
  ThermalMaterial,
} from './ThermalMaterial';

/* =========================================
   TIPOS Y CONFIGURACIÓN
========================================= */

type RenderMode =
  | 'texture'
  | 'geometry'
  | 'portrait';

const colors: Record<string, string> = {
  sol: '#F5B952',
  mercurio: '#8E8278',
  venus: '#D6A46C',
  tierra: '#2A82AD',
  luna: '#ACB2BB',
  marte: '#B95745',
  jupiter: '#C99265',
  saturno: '#D5B77E',
  urano: '#73B7C5',
  neptuno: '#466CC2',
  ceres: '#887A70',
  pluton: '#8D7467',
};

const mineralParticles = [
  { left: '16%', top: '34%', size: 10 },
  { left: '35%', top: '67%', size: 7 },
  { left: '59%', top: '27%', size: 8 },
  { left: '75%', top: '59%', size: 12 },
  { left: '81%', top: '39%', size: 6 },
  { left: '44%', top: '44%', size: 5 },
  { left: '24%', top: '71%', size: 5 },
] as const;

const renderModes: {
  id: RenderMode;
  label: string;
}[] = [
    {
      id: 'texture',
      label: 'SUPERFICIE',
    },
    {
      id: 'geometry',
      label: 'GEOMETRÍA',
    },
    {
      id: 'portrait',
      label: 'VISTA 2D',
    },
  ];

const scanModeNames: Record<ScanLayer, string> = {
  optical: 'OBSERVACIÓN ÓPTICA',
  grid: 'CARTOGRAFÍA ORBITAL',
  latitude: 'PARALELOS GEOGRÁFICOS',
  signal: 'SIMULACIÓN TÉRMICA',
  holographic: 'RECONSTRUCCIÓN HOLOGRÁFICA',
};

const scanModeColors: Record<ScanLayer, string> = {
  optical: '#81DFFF',
  grid: '#75DFB5',
  latitude: '#75DFB5',
  signal: '#FFB45E',
  holographic: '#8C7CFF',
};

type PlanetSceneProps = {
  bodyId: string;
  texture?: Texture;
  rotation: RefObject<{
    x: number;
    y: number;
  }>;
  zoom: RefObject<{
    value: number;
  }>;
  interacting: RefObject<boolean>;
  reduceMotion: boolean;
  scanActive: boolean;
  scanLayer: ScanLayer;
  mode: RenderMode;
};

type PlanetVisualProps = {
  entry: CatalogEntry;
  scanActive?: boolean;
  scanLayer?: ScanLayer;
  onInteractionChange?: (
    active: boolean,
  ) => void;
};

/* =========================================
   ESCENA TRIDIMENSIONAL
========================================= */

function PlanetScene({
  bodyId,
  texture,
  rotation,
  zoom,
  interacting,
  reduceMotion,
  scanActive,
  scanLayer,
  mode,
}: PlanetSceneProps) {
  const group = useRef<Group>(null);

  const { preferences } = useAppPreferences();

  const profile = getGraphicsProfile(
    preferences.graphics,
  );

  const time = useRef(0);

  const surfaceColor =
    colors[bodyId] ?? color.orbit;

  const holographic =
    scanActive &&
    scanLayer === 'holographic';

  const thermal =
    scanActive &&
    scanLayer === 'signal' &&
    mode === 'texture' &&
    !!texture;

  useFrame((_, delta) => {
    if (
      !reduceMotion &&
      !interacting.current
    ) {
      time.current += Math.min(
        delta,
        0.05,
      );
    }

    if (!group.current) {
      return;
    }

    group.current.rotation.x =
      rotation.current.x;

    group.current.rotation.y =
      rotation.current.y +
      (
        reduceMotion
          ? 0
          : time.current * 0.055
      );

    group.current.rotation.z =
      bodyId === 'urano'
        ? -1.7
        : bodyId === 'saturno'
          ? -0.32
          : -0.08;

    const targetScale =
      zoom.current.value *
      (scanActive ? 0.85 : 1);

    const currentScale =
      group.current.scale.x;

    const nextScale =
      reduceMotion
        ? targetScale
        : currentScale +
        (targetScale - currentScale) *
        Math.min(delta * 8, 1);

    group.current.scale.setScalar(
      nextScale,
    );
  });

  return (
    <>
      {/* ENTORNO */}

      <color
        attach="background"
        args={['#050810']}
      />

      <ambientLight intensity={1.2} />

      <directionalLight
        position={[-3, 4, 5]}
        intensity={2.5}
      />

      {/* CUERPO CELESTE */}

      <group ref={group}>
        <mesh>
          <sphereGeometry
            args={[
              1,
              profile.sphereWidthSegments,
              profile.sphereHeightSegments,
            ]}
          />

          {holographic ? (
            <meshBasicMaterial
              color="#10132C"
              side={FrontSide}
              depthTest
              depthWrite
              toneMapped={false}
            />
          ) : thermal && texture ? (
            <ThermalMaterial
              texture={texture}
            />
          ) : mode === 'geometry' ? (
            <meshStandardMaterial
              color="#537DFF"
              roughness={0.8}
              metalness={0}
            />
          ) : (
            <meshBasicMaterial
              map={texture ?? null}
              color={
                texture
                  ? '#FFFFFF'
                  : surfaceColor
              }
              transparent={false}
              opacity={1}
              side={FrontSide}
              depthTest
              depthWrite
              toneMapped={false}
            />
          )}
        </mesh>

        {/* ANILLOS DE SATURNO */}

        {bodyId === 'saturno' && (
          <group
            rotation-x={Math.PI / 2}
          >
            <mesh>
              <ringGeometry
                args={[1.28, 1.53, profile.ringSegments]}
              />

              <meshBasicMaterial
                color={
                  holographic
                    ? '#8C7CFF'
                    : '#C5AC85'
                }
                side={DoubleSide}
                transparent
                opacity={
                  holographic ? 0.35 : 0.7
                }
                depthWrite={false}
              />
            </mesh>

            <mesh>
              <ringGeometry
                args={[1.58, 1.87, profile.ringSegments]}
              />

              <meshBasicMaterial
                color={
                  holographic
                    ? '#81DFFF'
                    : '#E2D0AD'
                }
                side={DoubleSide}
                transparent
                opacity={
                  holographic ? 0.5 : 0.85
                }
                depthWrite={false}
              />
            </mesh>

            <mesh>
              <ringGeometry
                args={[1.91, 2.02, profile.ringSegments]}
              />

              <meshBasicMaterial
                color={
                  holographic
                    ? '#8C7CFF'
                    : '#9B8C77'
                }
                side={DoubleSide}
                transparent
                opacity={
                  holographic ? 0.3 : 0.5
                }
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/* ESCÁNER ORBITAL */}

        {scanActive && (
          <OrbitalScanEffects
            layer={scanLayer}
            reduceMotion={reduceMotion}
          />
        )}
      </group>
    </>
  );
}

/* =========================================
   MANEJO DE ERRORES
========================================= */

class PlanetErrorBoundary extends Component<
  {
    children: ReactNode;
    fallback: ReactNode;
    onError: (message: string) => void;
  },
  {
    failed: boolean;
  }
> {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  componentDidCatch(
    error: Error,
    _info: ErrorInfo,
  ) {
    console.error(
      '[COSMOS 3D]',
      error,
    );

    this.props.onError(
      error.message,
    );
  }

  render() {
    return this.state.failed
      ? this.props.fallback
      : this.props.children;
  }
}

/* =========================================
   UTILIDADES
========================================= */

function clamp(
  value: number,
  min: number,
  max: number,
) {
  return Math.min(
    max,
    Math.max(min, value),
  );
}

/* =========================================
   VISUALIZADOR PLANETARIO
========================================= */

export function PlanetVisual({
  entry,
  scanActive = false,
  scanLayer = 'grid',
  onInteractionChange,
}: PlanetVisualProps) {
  const bodyId =
    entry.type === 'body'
      ? entry.id
      : entry.representative;

  const resource =
    textureByBodyId(bodyId);

  const [mode, setMode] =
    useState<RenderMode>('texture');

  const [textureResult, setTextureResult] =
    useState<{
      resourceId: string;
      texture?: Texture;
      error?: string;
    }>();

  const [rendererResult, setRendererResult] =
    useState<{
      key: string;
      ready: boolean;
      error?: string;
    }>();

  const [
    fallbackImageFailedId,
    setFallbackImageFailedId,
  ] = useState<string>();

  const rotation = useRef({
    x: 0.12,
    y: -0.72,
  });

  const zoom = useRef({
    value: 1,
  });

  const interacting =
    useRef(false);

  const previousGesture = useRef<{
    x: number;
    y: number;
  } | null>(null);

  const pinchDistance =
    useRef<number | undefined>(
      undefined,
    );

  const reduceMotion =
    useMotionPreference()
      .shouldReduceMotion;

  const rendererKey =
    `${bodyId}-${mode}`;

  const currentTextureResult =
    resource &&
      textureResult?.resourceId === resource.id
      ? textureResult
      : undefined;

  const texture =
    currentTextureResult?.texture;

  const textureError =
    currentTextureResult?.error;

  const rendererError =
    rendererResult?.key === rendererKey
      ? rendererResult.error
      : undefined;

  const rendererReady =
    rendererResult?.key === rendererKey &&
    rendererResult.ready &&
    !rendererError;

  const fallbackResource =
    bodyId === 'tierra'
      ? resourceById('earth')
      : resource;

  const portrait =
    getPlanetPortrait(bodyId);

  const fallbackSource =
    portrait ?? fallbackResource?.source;

  const fallbackId =
    portrait
      ? `portrait-${bodyId}`
      : fallbackResource?.id ?? bodyId;

  const fallbackImageFailed =
    fallbackId === fallbackImageFailedId;

  const effectiveScanActive =
    scanActive &&
    mode !== 'portrait';

  const scannerTone =
    scanModeColors[scanLayer];

  /* =========================================
     CONTROL DE INTERACCIÓN
  ========================================= */

  const endInteraction = useCallback(() => {
    interacting.current = false;

    previousGesture.current = null;

    pinchDistance.current = undefined;

    onInteractionChange?.(false);
  }, [onInteractionChange]);

  useEffect(() => {
    return () => {
      endInteraction();
    };
  }, [
    bodyId,
    mode,
    endInteraction,
  ]);

  /* =========================================
     INICIALIZACIÓN DE EXPO GL
  ========================================= */

  const handleCanvasCreated = useCallback(
    ({
      gl,
    }: {
      gl: {
        getContext: () => {
          isContextLost: () => boolean;
        };
      };
    }) => {
      try {
        if (
          gl.getContext().isContextLost()
        ) {
          throw new Error(
            'El contexto GL está perdido.',
          );
        }

        setRendererResult({
          key: rendererKey,
          ready: true,
        });
      } catch (error) {
        setRendererResult({
          key: rendererKey,
          ready: false,
          error:
            error instanceof Error
              ? error.message
              : 'No se pudo iniciar Expo GL.',
        });
      }
    },
    [rendererKey],
  );

  /* =========================================
     CARGA NATIVA DE TEXTURAS CON SKIA
  ========================================= */

  useEffect(() => {
    let cancelled = false;

    let loadedTexture:
      | Texture
      | undefined;

    if (!resource) {
      return;
    }

    loadPlanetTexture(resource.source)
      .then(loaded => {
        if (cancelled) {
          loaded.dispose();

          return;
        }

        loadedTexture = loaded;

        setTextureResult({
          resourceId: resource.id,
          texture: loaded,
        });

        console.log(
          '[COSMOS] Textura nativa cargada:',
          resource.id,
          loaded.image.width,
          loaded.image.height,
        );
      })
      .catch(error => {
        if (cancelled) {
          return;
        }

        reportResourceFailure(
          resource.id,
          'decode',
        );

        console.error(
          '[COSMOS] Error de textura:',
          resource.id,
          error,
        );

        setTextureResult({
          resourceId: resource.id,
          error:
            error instanceof Error
              ? error.message
              : 'No se pudo cargar la textura nativa.',
        });
      });

    return () => {
      cancelled = true;

      loadedTexture?.dispose();
    };
  }, [resource]);

  /* =========================================
     ESTADO DEL RENDERIZADOR
  ========================================= */

  const canvasCanStart =
    entry.type === 'body' &&
    mode !== 'portrait' &&
    !rendererError &&
    (
      mode === 'geometry' ||
      (!!texture && !textureError)
    );

  const show3D =
    canvasCanStart &&
    rendererReady;

  const canInteract =
    entry.type === 'body' &&
    mode !== 'portrait' &&
    canvasCanStart;

  /* =========================================
     GESTOS TÁCTILES
  ========================================= */

  function beginInteraction(
    event: GestureResponderEvent,
  ) {
    if (!canInteract) {
      return;
    }

    interacting.current = true;

    onInteractionChange?.(true);

    const touches =
      event.nativeEvent.touches;

    const first =
      touches?.[0];

    previousGesture.current = {
      x:
        first?.pageX ??
        event.nativeEvent.pageX ??
        0,

      y:
        first?.pageY ??
        event.nativeEvent.pageY ??
        0,
    };

    pinchDistance.current =
      undefined;
  }

  function moveInteraction(
    event: GestureResponderEvent,
  ) {
    if (!canInteract) {
      return;
    }

    const touches =
      event.nativeEvent.touches;

    // ZOOM CON DOS DEDOS

    if (touches?.length >= 2) {
      const dx =
        touches[1].pageX -
        touches[0].pageX;

      const dy =
        touches[1].pageY -
        touches[0].pageY;

      const distance =
        Math.hypot(dx, dy);

      if (
        pinchDistance.current &&
        distance > 0
      ) {
        zoom.current.value = clamp(
          zoom.current.value *
          (
            distance /
            pinchDistance.current
          ),
          0.78,
          1.25,
        );
      }

      pinchDistance.current =
        distance;

      previousGesture.current =
        null;

      return;
    }

    // ROTACIÓN CON UN DEDO

    const first =
      touches?.[0];

    const point = {
      x:
        first?.pageX ??
        event.nativeEvent.pageX ??
        0,

      y:
        first?.pageY ??
        event.nativeEvent.pageY ??
        0,
    };

    if (
      pinchDistance.current !== undefined
    ) {
      pinchDistance.current =
        undefined;

      previousGesture.current =
        point;

      return;
    }

    if (previousGesture.current) {
      const dx =
        point.x -
        previousGesture.current.x;

      const dy =
        point.y -
        previousGesture.current.y;

      rotation.current.y +=
        dx * 0.009;

      rotation.current.x +=
        dy * 0.009;
    }

    previousGesture.current =
      point;
  }

  /* =========================================
     CONTROLES DE VISUALIZACIÓN
  ========================================= */

  function changeMode(
    nextMode: RenderMode,
  ) {
    if (nextMode === mode) {
      return;
    }

    endInteraction();

    setRendererResult(undefined);

    setMode(nextMode);
  }

  function resetView() {
    rotation.current = {
      x: 0.12,
      y: -0.72,
    };

    zoom.current.value = 1;
  }

  /* =========================================
     TELEMETRÍA DEL INSTRUMENTO
  ========================================= */

  const diagnostic =
    entry.type === 'region'
      ? 'REGIÓN ORBITAL / ATLAS LOCAL'
      : mode === 'portrait'
        ? 'REPRESENTACIÓN / VISTA 2D'
        : rendererError
          ? 'RENDERIZADOR NO DISPONIBLE'
          : mode === 'texture' && textureError
            ? 'ERROR DE TEXTURA / VISTA 2D'
            : fallbackImageFailed && !show3D
              ? 'IMAGEN NO DISPONIBLE'
              : show3D
                ? effectiveScanActive
                  ? scanLayer === 'signal' &&
                    mode !== 'texture'
                    ? 'TÉRMICO / REQUIERE SUPERFICIE'
                    : scanModeNames[scanLayer]
                  : mode === 'geometry'
                    ? 'INSPECCIÓN GEOMÉTRICA'
                    : 'OBSERVACIÓN / SUPERFICIE 3D'
                : canvasCanStart
                  ? 'INICIANDO INSTRUMENTOS'
                  : 'CARGANDO ATLAS PLANETARIO';

  /* =========================================
     INTERFAZ PRINCIPAL
  ========================================= */

  return (
    <View style={local.container}>
      <View
        testID={`planet-3d-stage-${bodyId}`}
        style={[
          local.stage,
          effectiveScanActive &&
          show3D && {
            borderColor:
              scannerTone + '66',
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={local.halo}
        />

        {/* RENDERIZADOR 3D */}

        {canvasCanStart && (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            style={local.glCanvas}
            testID={`planet-gl-${bodyId}`}
          >
            <PlanetErrorBoundary
              key={rendererKey}
              fallback={<View />}
              onError={message => {
                setRendererResult({
                  key: rendererKey,
                  ready: false,
                  error: message,
                });
              }}
            >
              <Canvas
                key={rendererKey}
                accessibilityLabel={
                  `Modelo tridimensional de ${entry.name}`
                }
                camera={{
                  position: [
                    0,
                    0,
                    bodyId === 'saturno'
                      ? 6.8
                      : 4.2,
                  ],
                  fov: 45,
                  near: 0.1,
                  far: 100,
                }}
                gl={{
                  alpha: false,
                  antialias: true,
                }}
                style={
                  StyleSheet.absoluteFill
                }
                onCreated={
                  handleCanvasCreated
                }
              >
                <PlanetScene
                  bodyId={bodyId}
                  texture={
                    mode === 'texture'
                      ? texture
                      : undefined
                  }
                  rotation={rotation}
                  zoom={zoom}
                  interacting={interacting}
                  reduceMotion={reduceMotion}
                  scanActive={
                    effectiveScanActive
                  }
                  scanLayer={scanLayer}
                  mode={mode}
                />
              </Canvas>
            </PlanetErrorBoundary>
          </View>
        )}

        {/* REGIONES ORBITALES */}

        {entry.type === 'region' ? (
          <View style={local.belt}>
            {mineralParticles.map(
              (particle, index) => (
                <View
                  key={index}
                  style={[
                    local.rock,
                    {
                      left: particle.left,
                      top: particle.top,
                      width: particle.size,
                      height: particle.size,
                    },
                  ]}
                />
              ),
            )}

            <View
              style={local.beltOrbit}
            />
          </View>
        ) : (
          !show3D && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[
                local.world,
                portrait
                  ? local.portraitWorld
                  : {
                    backgroundColor:
                      colors[bodyId] ??
                      color.orbit,
                  },
                bodyId === 'saturno' &&
                !!portrait &&
                local.saturnPortrait,
              ]}
            >
              {fallbackSource &&
                !fallbackImageFailed ? (
                <Image
                  testID={
                    `planet-texture-${bodyId}`
                  }
                  source={fallbackSource}
                  accessibilityIgnoresInvertColors
                  resizeMode={
                    portrait
                      ? 'contain'
                      : 'cover'
                  }
                  fadeDuration={0}
                  style={local.texture}
                  onError={() => {
                    reportResourceFailure(
                      fallbackResource?.id ??
                      fallbackId,
                      'decode',
                    );

                    setFallbackImageFailedId(
                      fallbackId,
                    );
                  }}
                />
              ) : (
                <View
                  style={[
                    local.surfaceFallback,
                    {
                      backgroundColor:
                        colors[bodyId] ??
                        color.orbit,
                    },
                  ]}
                />
              )}
            </View>
          )
        )}

        {/* MARCAS DEL INSTRUMENTO */}

        {effectiveScanActive &&
          show3D && (
            <View
              pointerEvents="none"
              style={local.scanOverlay}
            >
              <View
                style={[
                  local.corner,
                  local.cornerTopLeft,
                  {
                    borderColor:
                      scannerTone,
                  },
                ]}
              />

              <View
                style={[
                  local.corner,
                  local.cornerTopRight,
                  {
                    borderColor:
                      scannerTone,
                  },
                ]}
              />

              <View
                style={[
                  local.corner,
                  local.cornerBottomLeft,
                  {
                    borderColor:
                      scannerTone,
                  },
                ]}
              />

              <View
                style={[
                  local.corner,
                  local.cornerBottomRight,
                  {
                    borderColor:
                      scannerTone,
                  },
                ]}
              />

              <View
                style={local.scanReference}
              >
                <Text
                  style={[
                    local.scanReferenceText,
                    {
                      color: scannerTone,
                    },
                  ]}
                >
                  OBS / 01
                </Text>

                <Text
                  style={local.scanReferenceText}
                >
                  ATLAS LOCAL
                </Text>
              </View>

              <View
                style={local.scanScale}
              >
                {Array.from(
                  { length: 15 },
                  (_, index) => (
                    <View
                      key={index}
                      style={[
                        local.scaleTick,
                        {
                          width:
                            index % 5 === 0
                              ? 9
                              : 4,

                          backgroundColor:
                            scannerTone,

                          opacity:
                            index % 5 === 0
                              ? 0.8
                              : 0.3,
                        },
                      ]}
                    />
                  ),
                )}
              </View>
            </View>
          )}

        {/* ESTADO SUPERIOR */}

        <View
          accessibilityRole="text"
          accessibilityLiveRegion="polite"
          style={local.diagnostic}
          testID={
            `planet-render-status-${bodyId}`
          }
          pointerEvents="none"
        >
          <View
            style={[
              local.diagnosticDot,
              {
                backgroundColor:
                  show3D
                    ? effectiveScanActive
                      ? scannerTone
                      : color.success
                    : mode === 'portrait'
                      ? color.ice
                      : color.warning,
              },
            ]}
          />

          <Text
            style={[
              local.diagnosticText,
              effectiveScanActive &&
              show3D && {
                color: scannerTone,
              },
            ]}
          >
            {diagnostic}
          </Text>
        </View>

        {/* CALIBRACIÓN INFERIOR */}

        <View
          pointerEvents="none"
          style={local.calibration}
        >
          <Text
            style={[
              local.calibrationText,
              effectiveScanActive &&
              show3D && {
                color: scannerTone,
              },
            ]}
          >
            {effectiveScanActive && show3D
              ? 'SCAN'
              : 'VISTA'}
            {' / '}
            {entry.id.toUpperCase()}
          </Text>

          <View
            style={[
              local.calibrationRule,
              effectiveScanActive &&
              show3D && {
                backgroundColor:
                  scannerTone + '55',
              },
            ]}
          />

          {effectiveScanActive &&
            show3D && (
              <Text
                style={[
                  local.liveText,
                  {
                    color: scannerTone,
                  },
                ]}
              >
                ACTIVO
              </Text>
            )}
        </View>

        {/* SUPERFICIE DE GESTOS */}

        {canInteract && (
          <View
            style={local.gestureSurface}
            onStartShouldSetResponder={
              () => true
            }
            onMoveShouldSetResponder={
              () => true
            }
            onResponderGrant={
              beginInteraction
            }
            onResponderMove={
              moveInteraction
            }
            onResponderRelease={
              endInteraction
            }
            onResponderTerminate={
              endInteraction
            }
            onResponderTerminationRequest={
              () => false
            }
          />
        )}
      </View>

      {/* MODOS DE RENDERIZADO */}

      {entry.type === 'body' && (
        <>
          <View style={local.modeRow}>
            {renderModes.map(item => {
              const selected =
                item.id === mode;

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected,
                  }}
                  onPress={() =>
                    changeMode(item.id)
                  }
                  style={({ pressed }) => [
                    local.modeButton,
                    selected &&
                    local.modeButtonActive,
                    pressed &&
                    local.buttonPressed,
                  ]}
                >
                  <View
                    style={[
                      local.modeIndicator,
                      selected &&
                      local.modeIndicatorActive,
                    ]}
                  />

                  <Text
                    style={[
                      local.modeText,
                      selected &&
                      local.modeTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* INSTRUCCIONES DE INTERACCIÓN */}

          <View style={local.controls}>
            <Text style={local.hint}>
              {mode === 'portrait'
                ? 'Retrato planetario del atlas local.'
                : 'Arrastra para rotar · Pellizca para acercar'}
            </Text>

            {mode !== 'portrait' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  'Restablecer vista planetaria'
                }
                onPress={resetView}
                style={({ pressed }) => [
                  local.resetButton,
                  pressed &&
                  local.buttonPressed,
                ]}
              >
                <Text style={local.resetIcon}>
                  ↻
                </Text>

                <Text style={local.resetText}>
                  REINICIAR
                </Text>
              </Pressable>
            )}
          </View>

          {/* INFORMACIÓN DEL ESCÁNER */}

          {scanActive &&
            mode === 'portrait' && (
              <View style={local.notice}>
                <Text
                  style={local.noticeTitle}
                >
                  ESCÁNER EN ESPERA
                </Text>

                <Text
                  style={local.noticeText}
                >
                  Selecciona Superficie o
                  Geometría para utilizar
                  los instrumentos
                  tridimensionales.
                </Text>
              </View>
            )}

          {effectiveScanActive &&
            scanLayer === 'signal' &&
            mode === 'geometry' && (
              <View style={local.notice}>
                <Text
                  style={local.noticeTitle}
                >
                  TEXTURA REQUERIDA
                </Text>

                <Text
                  style={local.noticeText}
                >
                  Selecciona Superficie
                  para activar la
                  simulación térmica.
                </Text>
              </View>
            )}

          {effectiveScanActive &&
            show3D &&
            scanLayer === 'signal' &&
            mode === 'texture' && (
              <View
                style={local.thermalLegend}
              >
                <View
                  style={local.legendHeader}
                >
                  <Text
                    style={local.legendTitle}
                  >
                    INTENSIDAD TONAL
                  </Text>

                  <Text
                    style={local.legendNote}
                  >
                    SIMULACIÓN
                  </Text>
                </View>

                <View
                  style={local.legendGradient}
                >
                  {[
                    '#08052E',
                    '#0D2EF2',
                    '#B80AAD',
                    '#FF2614',
                    '#FF9405',
                    '#FFF5A3',
                  ].map(tone => (
                    <View
                      key={tone}
                      style={[
                        local.legendSegment,
                        {
                          backgroundColor:
                            tone,
                        },
                      ]}
                    />
                  ))}
                </View>

                <View
                  style={local.legendLabels}
                >
                  <Text
                    style={local.legendLabel}
                  >
                    BAJA
                  </Text>

                  <Text
                    style={local.legendLabel}
                  >
                    ALTA
                  </Text>
                </View>

                <Text
                  style={local.legendDisclaimer}
                >
                  Representación ilustrativa.
                  No corresponde a
                  temperaturas reales.
                </Text>
              </View>
            )}

          {/* ERRORES DEL RENDERIZADOR */}

          {!!rendererError && (
            <Text style={local.error}>
              {rendererError}
            </Text>
          )}

          {mode === 'texture' &&
            !!textureError && (
              <Text style={local.error}>
                {textureError}
              </Text>
            )}
        </>
      )}
    </View>
  );
}

/* =========================================
   ESTILOS
========================================= */

const local = StyleSheet.create({
  container: {
    width: '100%',
    gap: 12,
  },

  stage: {
    width: '100%',
    aspectRatio: 1,
    minHeight: 280,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#050810',
  },

  halo: {
    position: 'absolute',
    width: '76%',
    aspectRatio: 1,
    borderRadius: 1000,
    backgroundColor: '#315EA515',
  },

  glCanvas: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
  },

  gestureSurface: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
  },

  world: {
    position: 'relative',
    zIndex: 3,
    width: '68%',
    aspectRatio: 1,
    borderRadius: 1000,
    overflow: 'hidden',
  },

  portraitWorld: {
    width: '84%',
    borderRadius: 0,
    backgroundColor: 'transparent',
    overflow: 'visible',
  },

  saturnPortrait: {
    width: '94%',
  },

  texture: {
    width: '100%',
    height: '100%',
  },

  surfaceFallback: {
    ...StyleSheet.absoluteFill,
    borderRadius: 1000,
  },

  scanOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
  },

  corner: {
    position: 'absolute',
    width: 19,
    height: 19,
    opacity: 0.8,
  },

  cornerTopLeft: {
    top: 42,
    left: 14,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },

  cornerTopRight: {
    top: 42,
    right: 14,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
  },

  cornerBottomLeft: {
    bottom: 42,
    left: 14,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
  },

  cornerBottomRight: {
    bottom: 42,
    right: 14,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
  },

  scanReference: {
    position: 'absolute',
    top: 48,
    left: 23,
    gap: 5,
  },

  scanReferenceText: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 7,
    letterSpacing: 0.6,
  },

  scanScale: {
    position: 'absolute',
    top: '32%',
    right: 15,
    bottom: '32%',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  scaleTick: {
    height: 1,
  },

  diagnostic: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  diagnosticDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  diagnosticText: {
    flexShrink: 1,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.4,
  },

  calibration: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  calibrationText: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },

  calibrationRule: {
    height: 1,
    flex: 1,
    backgroundColor: color.orbitLine,
  },

  liveText: {
    fontFamily: font.monoMedium,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  modeRow: {
    flexDirection: 'row',
    gap: 6,
  },

  modeButton: {
    flex: 1,
    minHeight: 54,
    paddingHorizontal: 4,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  modeButtonActive: {
    borderColor: '#81DFFF88',
    backgroundColor: '#102639',
  },

  modeIndicator: {
    width: 12,
    height: 2,
    borderRadius: 2,
    backgroundColor: color.line,
  },

  modeIndicatorActive: {
    width: 20,
    backgroundColor: color.ice,
  },

  modeText: {
    color: color.muted,
    fontFamily: font.monoMedium,
    fontSize: 9,
    textAlign: 'center',
  },

  modeTextActive: {
    color: color.ice,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  hint: {
    flex: 1,
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 17,
  },

  resetButton: {
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  resetIcon: {
    color: color.ice,
    fontSize: 19,
  },

  resetText: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
  },

  notice: {
    padding: 12,
    gap: 7,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: color.warning,
    backgroundColor: color.deep,
  },

  noticeTitle: {
    color: color.warning,
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 0.6,
  },

  noticeText: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 18,
  },

  thermalLegend: {
    padding: 13,
    gap: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  legendTitle: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  legendNote: {
    color: '#FFB45E',
    fontFamily: font.mono,
    fontSize: 8,
  },

  legendGradient: {
    height: 8,
    flexDirection: 'row',
    borderRadius: 4,
    overflow: 'hidden',
  },

  legendSegment: {
    flex: 1,
  },

  legendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  legendLabel: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
  },

  legendDisclaimer: {
    color: color.subtle,
    fontFamily: font.regular,
    fontSize: 10,
    lineHeight: 16,
  },

  error: {
    color: color.warning,
    fontFamily: font.mono,
    fontSize: 10,
    lineHeight: 16,
  },

  belt: {
    width: '64%',
    aspectRatio: 1,
    borderRadius: 1000,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.orbitLine,
    transform: [
      {
        scaleX: 1.35,
      },
    ],
  },

  beltOrbit: {
    position: 'absolute',
    top: '25%',
    left: '25%',
    width: '50%',
    height: '50%',
    borderWidth: 1,
    borderRadius: 1000,
    borderColor: '#63D8FF44',
  },

  rock: {
    position: 'absolute',
    borderRadius: 20,
    backgroundColor: '#B7A58F',
    borderWidth: 1,
    borderColor: '#F0D8B477',
  },

  buttonPressed: {
    opacity: 0.65,
  },
});
