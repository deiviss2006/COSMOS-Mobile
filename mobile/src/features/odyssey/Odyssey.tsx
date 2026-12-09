import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOdysseyEngine } from './useOdysseyEngine';

import {
  useFocusEffect,
  usePathname,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AppState,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  color,
  font,
} from '../../design/theme';

import { FeaturePage } from '../../ui/FeaturePage';

import { useAnimationActive } from '../../ui/useAnimationActive';

import { useMotionPreference } from '../../ui/MotionPreference';

import { OdysseyScene } from './OdysseyScene';

import {
  createRun,
  EXTRACTION_SECONDS,
  pauseRun,
  resumeRun,
  startRun,
  SHIP_MARGIN,
  type AsteroidRunState,
} from './simulation';

import {
  EMPTY_RECORD,
  parseMissionRecord,
  updateMissionRecord,
  type MissionRecord,
} from './records';

const RECORD_KEY =
  'cosmos.odyssey.asteroid-run.record.v1';

/* =========================================
   UTILIDADES
========================================= */

function clamp(
  value: number,
  min: number,
  max: number,
) {
  return Math.max(
    min,
    Math.min(max, value),
  );
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : String(error);
}

function statusLabel(
  status: AsteroidRunState['status'],
) {
  switch (status) {
    case 'ready':
      return 'LISTA';

    case 'running':
      return 'EN CURSO';

    case 'paused':
      return 'PAUSA';

    case 'won':
      return 'COMPLETADA';

    default:
      return 'INTERRUMPIDA';
  }
}

function formatTime(seconds: number) {
  const value = Math.max(
    0,
    Math.ceil(seconds),
  );

  const minutes = Math.floor(value / 60);

  const remaining = value % 60;

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(remaining).padStart(2, '0')
  );
}

/* =========================================
   INDICADORES DE NAVEGACIÓN
========================================= */

function Meter({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  const percentage = clamp(
    Math.ceil(value),
    0,
    100,
  );

  const activeTone =
    percentage <= 25
      ? color.danger
      : tone;

  return (
    <View style={local.meter}>
      <View style={local.meterHeader}>
        <Text style={local.micro}>
          {label}
        </Text>

        <Text
          style={[
            local.meterValue,
            { color: activeTone },
          ]}
        >
          {percentage}%
        </Text>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: percentage,
        }}
        style={local.meterTrack}
      >
        {Array.from(
          { length: 20 },
          (_, index) => (
            <View
              key={index}
              style={[
                local.meterSegment,
                {
                  backgroundColor:
                    index * 5 < percentage
                      ? activeTone
                      : '#223148',
                },
              ]}
            />
          ),
        )}
      </View>
    </View>
  );
}

function Hud({
  game,
}: {
  game: AsteroidRunState;
}) {
  const progress = clamp(
    game.elapsed / EXTRACTION_SECONDS,
    0,
    1,
  );

  return (
    <View style={local.hud}>
      <View style={local.hudHeading}>
        <Text style={local.hudCode}>
          COSMOS–01 / TELEMETRÍA
        </Text>

        <View style={local.liveIndicator}>
          <View
            style={[
              local.dot,
              {
                backgroundColor:
                  game.status === 'running'
                    ? color.success
                    : color.muted,
              },
            ]}
          />

          <Text style={local.micro}>
            {statusLabel(game.status)}
          </Text>
        </View>
      </View>

      <View style={local.stats}>
        <View style={local.stat}>
          <Text style={local.micro}>
            PUNTUACIÓN
          </Text>

          <Text style={local.score}>
            {String(game.score).padStart(5, '0')}
          </Text>
        </View>

        <View style={local.statDivider} />

        <View style={local.stat}>
          <Text style={local.micro}>
            MUESTRAS
          </Text>

          <Text style={local.statValue}>
            {String(game.samples).padStart(2, '0')}
          </Text>
        </View>

        <View style={local.statDivider} />

        <View style={local.stat}>
          <Text style={local.micro}>
            EXTRACCIÓN
          </Text>

          <Text style={local.statValue}>
            {formatTime(
              EXTRACTION_SECONDS -
              game.elapsed,
            )}
          </Text>
        </View>
      </View>

      <View style={local.meters}>
        <Meter
          label="ENERGÍA"
          value={game.energy}
          tone={color.ice}
        />

        <Meter
          label="INTEGRIDAD"
          value={game.integrity}
          tone={color.success}
        />
      </View>

      <View style={local.routeTrack}>
        <View
          style={[
            local.routeFill,
            {
              width: `${progress * 100}%`,
            },
          ]}
        />
      </View>

      <View style={local.routeLabels}>
        <Text style={local.micro}>
          RUTA DE EXTRACCIÓN
        </Text>

        <Text style={local.micro}>
          {Math.floor(game.distance)} KM
        </Text>
      </View>
    </View>
  );
}

/* =========================================
   PANTALLAS DE ESTADO
========================================= */

function MissionOverlay({
  game,
  onAction,
}: {
  game: AsteroidRunState;
  onAction: () => void;
}) {
  const ready = game.status === 'ready';

  const paused = game.status === 'paused';

  const won = game.status === 'won';

  const finished =
    won || game.status === 'lost';

  const tone =
    won
      ? color.success
      : game.status === 'lost'
        ? color.danger
        : color.ice;

  const code =
    ready
      ? 'SISTEMAS PREPARADOS'
      : paused
        ? 'MISIÓN EN PAUSA'
        : won
          ? 'EXTRACCIÓN COMPLETADA'
          : 'MISIÓN INTERRUMPIDA';

  const title =
    ready
      ? 'El cinturón te espera.'
      : paused
        ? 'Vuelo suspendido.'
        : won
          ? 'Misión cumplida.'
          : 'Señal perdida.';

  const action =
    ready
      ? 'Iniciar misión'
      : paused
        ? 'Reanudar misión'
        : 'Nueva misión';

  return (
    <View style={local.overlay}>
      <View
        style={[
          local.overlayOrbit,
          {
            borderColor: tone + '66',
          },
        ]}
      >
        <View
          style={[
            local.overlayOrbitInner,
            {
              borderColor: tone + '44',
            },
          ]}
        />

        <Text
          style={[
            local.overlaySymbol,
            { color: tone },
          ]}
        >
          {ready
            ? '⌖'
            : paused
              ? 'Ⅱ'
              : won
                ? '✓'
                : '!'}
        </Text>
      </View>

      <Text
        style={[
          local.overlayCode,
          { color: tone },
        ]}
      >
        {code}
      </Text>

      <Text style={local.overlayTitle}>
        {title}
      </Text>

      {ready && (
        <Text style={local.overlayDescription}>
          Pilota la COSMOS–01, evita los
          asteroides y recupera muestras
          hasta alcanzar la extracción.
        </Text>
      )}

      {paused && (
        <Text style={local.overlayDescription}>
          Los instrumentos permanecen
          en espera de tus instrucciones.
        </Text>
      )}

      {finished && (
        <View style={local.result}>
          <Text
            style={[
              local.resultScore,
              { color: tone },
            ]}
          >
            {game.score.toLocaleString('es')}
          </Text>

          <Text style={local.micro}>
            PUNTOS OBTENIDOS
          </Text>

          <View style={local.resultDetails}>
            <View style={local.resultItem}>
              <Text style={local.resultValue}>
                {game.samples}
              </Text>

              <Text style={local.micro}>
                MUESTRAS
              </Text>
            </View>

            <View style={local.resultItem}>
              <Text style={local.resultValue}>
                {formatTime(game.elapsed)}
              </Text>

              <Text style={local.micro}>
                TIEMPO
              </Text>
            </View>
          </View>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          finished
            ? 'Reiniciar misión'
            : action
        }
        onPress={onAction}
        style={({ pressed }) => [
          local.primaryButton,
          {
            borderColor: tone + '88',
          },
          pressed && local.pressed,
        ]}
      >
        <Text style={local.primaryButtonText}>
          {action}
        </Text>

        <Text
          style={[
            local.primaryButtonIcon,
            { color: tone },
          ]}
        >
          {finished ? '↻' : '›'}
        </Text>
      </Pressable>
    </View>
  );
}

/* =========================================
   PANTALLA PRINCIPAL
========================================= */

export default function Odyssey() {
  const pathname = usePathname();

  const isActive = useAnimationActive(
    pathname === '/odyssey',
  );

  const reduceMotion =
    useMotionPreference()
      .shouldReduceMotion;

  const {
    game,
    setGame,
    scene,
    stateRef,
    inputRef,
  } = useOdysseyEngine(isActive);

  const [piloting, setPiloting] =
    useState(false);

  const [record, setRecord] =
    useState<MissionRecord>(EMPTY_RECORD);

  const [recordReady, setRecordReady] =
    useState(false);

  const [recordMessage, setRecordMessage] =
    useState('');

  const [fieldSize, setFieldSize] =
    useState({
      width: 0,
      height: 0,
    });


  const dragOrigin = useRef({
    pageX: 0,
    shipX: 0.5,
  });

  const recordSaveKey = useRef('');

  const running =
    game.status === 'running';

  const isPiloting =
    running && piloting;

  const stopPiloting = useCallback(() => {
    inputRef.current = {};

    setPiloting(false);
  }, [inputRef]);

  /* =========================================
     RECUPERAR RÉCORD
  ========================================= */

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(RECORD_KEY)
      .then(raw => {
        if (!mounted) return;

        const loaded =
          parseMissionRecord(raw);

        setRecord(loaded.record);

        setRecordMessage(
          loaded.warning ?? '',
        );
      })
      .catch(error => {
        if (!mounted) return;

        setRecordMessage(
          `No se pudo leer el récord local: ${errorText(error)}`,
        );
      })
      .finally(() => {
        if (mounted) {
          setRecordReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  /* =========================================
     CICLO DE VIDA
  ========================================= */

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopPiloting();

        setGame(current =>
          pauseRun(current),
        );
      };
    }, [stopPiloting, setGame]),
  );

  useEffect(() => {
    const subscription =
      AppState.addEventListener(
        'change',
        state => {
          if (state !== 'active') {
            stopPiloting();

            setGame(current =>
              pauseRun(current),
            );
          }
        },
      );

    return () => {
      subscription.remove();
    };
  }, [stopPiloting, setGame]);

  /* =========================================
     BUCLE DE SIMULACIÓN
  ========================================= */



  /* =========================================
     GUARDAR RÉCORD LOCAL
  ========================================= */

  useEffect(() => {
    if (
      !recordReady ||
      (
        game.status !== 'won' &&
        game.status !== 'lost'
      )
    ) {
      return;
    }

    const next = updateMissionRecord(
      record,
      game.score,
      game.samples,
    );

    if (next === record) {
      recordSaveKey.current = '';

      return;
    }

    const saveKey =
      `${game.score}:${game.samples}`;

    if (
      recordSaveKey.current === saveKey
    ) {
      return;
    }

    recordSaveKey.current = saveKey;

    AsyncStorage.setItem(
      RECORD_KEY,
      JSON.stringify(next),
    )
      .then(() => {
        setRecord(next);

        setRecordMessage(
          'Récord guardado en este dispositivo.',
        );
      })
      .catch(error => {
        setRecordMessage(
          `No se pudo guardar el récord local: ${errorText(error)}`,
        );
      });
  }, [
    game.samples,
    game.score,
    game.status,
    record,
    recordReady,
  ]);

  /* =========================================
     CONTROLES
  ========================================= */

  function start() {
    stopPiloting();

    setGame(current =>
      startRun(current),
    );
  }

  function pause() {
    stopPiloting();

    setGame(current =>
      pauseRun(current),
    );
  }

  function resume() {
    stopPiloting();

    setGame(current =>
      resumeRun(current),
    );
  }

  function restart() {
    stopPiloting();

    recordSaveKey.current = '';

    setGame(
      startRun(
        createRun(Date.now() | 0),
      ),
    );
  }

  function handleMissionAction() {
    if (game.status === 'ready') {
      start();
    } else if (game.status === 'paused') {
      resume();
    } else {
      restart();
    }
  }

  /* =========================================
     INTERFAZ
  ========================================= */

  return (
    <FeaturePage
      scrollEnabled={!isPiloting}
      code="COSMOS ODYSSEY / MISIÓN 01"
      title="Asteroid Run"
      intro="Sobrevive al cinturón. Recupera las muestras. Regresa a casa."
    >
      {/* Identificación de misión */}

      <View style={local.missionHeader}>
        <View style={local.missionIdentity}>
          <View style={local.missionBadge}>
            <Text style={local.missionNumber}>
              01
            </Text>
          </View>

          <View style={local.missionInfo}>
            <Text style={local.missionCode}>
              CINTURÓN PRINCIPAL
            </Text>

            <Text style={local.micro}>
              OPERACIÓN DE EXTRACCIÓN
            </Text>
          </View>
        </View>

        <Text style={local.missionDuration}>
          75 S
        </Text>
      </View>

      {/* Instrumentos */}

      <Hud game={game} />

      {/* Escenario interactivo */}

      <View
        testID="odyssey-field"
        accessible={running}
        accessibilityRole={
          running
            ? 'adjustable'
            : undefined
        }
        accessibilityLabel={
          `Campo de misión. Nave en ${Math.round(game.ship.x * 100)} por ciento horizontal, ${Math.round(game.ship.y * 100)} por ciento vertical. ${game.obstacles.length} asteroides y ${game.samplesInField.length} muestras visibles.`
        }
        accessibilityActions={
          running
            ? [
              {
                name: 'increment',
                label: 'Mover nave a la derecha',
              },
              {
                name: 'decrement',
                label: 'Mover nave a la izquierda',
              },
            ]
            : []
        }
        onAccessibilityAction={event => {
          if (!running) return;

          const action =
            event.nativeEvent.actionName;

          if (
            action !== 'increment' &&
            action !== 'decrement'
          ) {
            return;
          }

          const direction =
            action === 'increment' ? 1 : -1;

          inputRef.current = {
            x: clamp(
              stateRef.current.ship.x + direction * 0.12,
              SHIP_MARGIN,
              1 - SHIP_MARGIN,
            ),
          };
        }}
        onLayout={event => {
          const { width, height } =
            event.nativeEvent.layout;

          setFieldSize({
            width,
            height,
          });
        }}
        onStartShouldSetResponder={
          () => running
        }
        onMoveShouldSetResponder={
          () => running
        }
        onResponderGrant={event => {
          if (!running) return;

          setPiloting(true);

          dragOrigin.current = {
            pageX:
              event.nativeEvent.pageX,

            shipX:
              stateRef.current.ship.x,
          };

          inputRef.current = {
            x: stateRef.current.ship.x,
          };
        }}
        onResponderMove={event => {
          if (
            !running ||
            fieldSize.width <= 0
          ) {
            return;
          }

          const movement =
            event.nativeEvent.pageX -
            dragOrigin.current.pageX;

          const target =
            dragOrigin.current.shipX +
            movement / fieldSize.width;

          inputRef.current = {
            x: clamp(
              target,
              SHIP_MARGIN,
              1 - SHIP_MARGIN,
            ),
          };
        }}
        onResponderRelease={
          stopPiloting
        }
        onResponderTerminate={
          stopPiloting
        }
        onResponderTerminationRequest={
          () => false
        }
        style={[
          local.field,
          game.collisionCooldown > 0.45 && {
            borderColor: color.danger,
          },
        ]}
      >
        {/* Motor gráfico Skia */}

        <OdysseyScene
          scene={scene}
          width={fieldSize.width}
          height={fieldSize.height}
          reduceMotion={reduceMotion}
        />

        {/* Identificadores de vuelo */}

        <View
          pointerEvents="none"
          style={local.fieldHeader}
        >
          <Text style={local.fieldCode}>
            SECTOR / 001
          </Text>

          <Text style={local.fieldCode}>
            COSMOS–01
          </Text>
        </View>

        {/* Alerta de impacto */}

        {running &&
          game.collisionCooldown > 0.45 && (
            <View
              pointerEvents="none"
              style={local.damageWarning}
            >
              <Text style={local.damageText}>
                IMPACTO / CASCO COMPROMETIDO
              </Text>
            </View>
          )}

        {/* Estado de pilotaje */}

        {running && (
          <View
            pointerEvents="none"
            style={local.fieldFooter}
          >
            <View
              style={[
                local.pilotDot,
                {
                  backgroundColor:
                    isPiloting
                      ? color.success
                      : color.ice,
                },
              ]}
            />

            <Text style={local.fieldCode}>
              {isPiloting
                ? 'PILOTAJE ACTIVO'
                : 'DESLIZA PARA PILOTAR'}
            </Text>
          </View>
        )}

        {/* Inicio, pausa y resultados */}

        {!running && (
          <MissionOverlay
            game={game}
            onAction={handleMissionAction}
          />
        )}
      </View>

      {/* Controles de vuelo */}

      {running ? (
        <View style={local.flightControls}>
          <View style={local.controlInfo}>
            <Text style={local.controlSymbol}>
              ‹ ─── ›
            </Text>

            <Text style={local.controlHint}>
              Arrastra el dedo sobre el escenario
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pausar misión"
            onPress={pause}
            style={({ pressed }) => [
              local.pauseButton,
              pressed && local.pressed,
            ]}
          >
            <Text style={local.pauseIcon}>
              Ⅱ
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={local.instructions}>
          <Text style={local.instructionsTitle}>
            PROTOCOLO DE VUELO
          </Text>

          <View style={local.instructionRow}>
            <View style={local.instructionIcon}>
              <Text style={local.instructionSymbol}>
                ↔
              </Text>
            </View>

            <View style={local.instructionInfo}>
              <Text style={local.instructionTitle}>
                Pilotaje horizontal
              </Text>

              <Text style={local.instructionText}>
                Desliza el dedo para mover la nave.
              </Text>
            </View>
          </View>

          <View style={local.instructionRow}>
            <View style={local.instructionIcon}>
              <Text
                style={[
                  local.instructionSymbol,
                  { color: '#75DFB5' },
                ]}
              >
                ◇
              </Text>
            </View>

            <View style={local.instructionInfo}>
              <Text style={local.instructionTitle}>
                Recuperación de muestras
              </Text>

              <Text style={local.instructionText}>
                Cada cristal aporta 200 puntos
                y recupera energía.
              </Text>
            </View>
          </View>

          <View style={local.instructionRow}>
            <View style={local.instructionIcon}>
              <Text
                style={[
                  local.instructionSymbol,
                  { color: color.danger },
                ]}
              >
                !
              </Text>
            </View>

            <View style={local.instructionInfo}>
              <Text style={local.instructionTitle}>
                Evita las colisiones
              </Text>

              <Text style={local.instructionText}>
                Los impactos dañan el casco
                y consumen energía.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Récord personal */}

      <View style={local.record}>
        <View style={local.recordHeader}>
          <Text style={local.hudCode}>
            ARCHIVO / RÉCORD PERSONAL
          </Text>

          <Text style={local.localLabel}>
            LOCAL
          </Text>
        </View>

        <View style={local.recordStats}>
          <View>
            <Text style={local.recordScore}>
              {record.bestScore.toLocaleString('es')}
            </Text>

            <Text style={local.micro}>
              MEJOR PUNTUACIÓN
            </Text>
          </View>

          <View style={local.recordSamples}>
            <Text style={local.recordSampleValue}>
              {record.bestSamples}
            </Text>

            <Text style={local.micro}>
              MUESTRAS
            </Text>
          </View>
        </View>

        {!!recordMessage && (
          <Text
            accessibilityRole="alert"
            style={local.recordMessage}
          >
            {recordMessage}
          </Text>
        )}
      </View>

      <Text style={local.disclaimer}>
        Experiencia de entretenimiento.
        Las velocidades y trayectorias
        no representan una simulación
        orbital científica.
      </Text>
    </FeaturePage>
  );
}

/* =========================================
   ESTILOS
========================================= */

const local = StyleSheet.create({
  micro: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.4,
  },

  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  missionIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  missionBadge: {
    width: 43,
    height: 43,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#537DFF55',
    backgroundColor: '#537DFF15',
    alignItems: 'center',
    justifyContent: 'center',
  },

  missionNumber: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 19,
  },

  missionInfo: {
    flex: 1,
    gap: 5,
  },

  missionCode: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  missionDuration: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
  },

  hud: {
    padding: 13,
    gap: 13,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    backgroundColor: '#0A1220',
  },

  hudHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 7,
  },

  hudCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },

  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: color.line,
  },

  score: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 23,
    fontVariant: ['tabular-nums'],
  },

  statValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 21,
    fontVariant: ['tabular-nums'],
  },

  meters: {
    flexDirection: 'row',
    gap: 14,
  },

  meter: {
    flex: 1,
    gap: 6,
  },

  meterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  meterValue: {
    fontFamily: font.monoMedium,
    fontSize: 10,
  },

  meterTrack: {
    height: 5,
    flexDirection: 'row',
    gap: 2,
  },

  meterSegment: {
    flex: 1,
    borderRadius: 1,
  },

  routeTrack: {
    height: 2,
    borderRadius: 2,
    backgroundColor: '#26364C',
    overflow: 'hidden',
  },

  routeFill: {
    height: '100%',
    backgroundColor: color.ice,
  },

  routeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -7,
  },

  field: {
    width: '100%',
    maxWidth: 480,
    aspectRatio: 0.78,
    minHeight: 340,
    alignSelf: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#304A68',
    borderRadius: 18,
    backgroundColor: '#03050D',
  },

  fieldHeader: {
    position: 'absolute',
    top: 25,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  fieldCode: {
    color: '#A3BBD5',
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  fieldFooter: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  pilotDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  damageWarning: {
    position: 'absolute',
    top: 47,
    left: 20,
    right: 20,
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: '#FF667A22',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FF667A55',
  },

  damageText: {
    color: color.danger,
    fontFamily: font.monoMedium,
    fontSize: 8,
    textAlign: 'center',
  },

  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#030711CC',
    gap: 13,
  },

  overlayOrbit: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  overlayOrbitInner: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
  },

  overlaySymbol: {
    fontSize: 32,
    fontFamily: font.regular,
  },

  overlayCode: {
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
  },

  overlayTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.7,
    textAlign: 'center',
  },

  overlayDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 260,
  },

  primaryButton: {
    width: '100%',
    maxWidth: 260,
    minHeight: 53,
    marginTop: 5,
    paddingHorizontal: 17,
    borderWidth: 1,
    borderRadius: 11,
    backgroundColor: '#172D48',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  primaryButtonText: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 15,
  },

  primaryButtonIcon: {
    fontSize: 27,
    fontFamily: font.regular,
  },

  result: {
    width: '100%',
    alignItems: 'center',
    gap: 5,
  },

  resultScore: {
    fontFamily: font.bold,
    fontSize: 37,
  },

  resultDetails: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 28,
    marginTop: 8,
  },

  resultItem: {
    alignItems: 'center',
    gap: 5,
  },

  resultValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 18,
  },

  flightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  controlInfo: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },

  controlSymbol: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 17,
    letterSpacing: 3,
  },

  controlHint: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    textAlign: 'center',
  },

  pauseButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pauseIcon: {
    color: color.ice,
    fontSize: 23,
  },

  instructions: {
    padding: 15,
    gap: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  instructionsTitle: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
  },

  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  instructionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#111C2F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  instructionSymbol: {
    color: color.ice,
    fontSize: 24,
  },

  instructionInfo: {
    flex: 1,
    gap: 4,
  },

  instructionTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 13,
  },

  instructionText: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 17,
  },

  record: {
    padding: 15,
    gap: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  localLabel: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
  },

  recordStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  recordScore: {
    color: color.ice,
    fontFamily: font.bold,
    fontSize: 34,
  },

  recordSamples: {
    alignItems: 'flex-end',
    gap: 5,
  },

  recordSampleValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 25,
  },

  recordMessage: {
    color: color.warning,
    fontFamily: font.regular,
    fontSize: 10,
    lineHeight: 16,
  },

  disclaimer: {
    color: color.subtle,
    fontFamily: font.regular,
    fontSize: 10,
    lineHeight: 17,
  },

  pressed: {
    opacity: 0.7,
  },
});
