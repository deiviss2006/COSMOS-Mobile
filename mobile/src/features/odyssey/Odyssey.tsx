import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, usePathname } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { color, font, layout, space, styles, typeScale } from '../../design/theme';
import { FeaturePage } from '../../ui/FeaturePage';
import { useAnimationActive } from '../../ui/useAnimationActive';
import { useMotionPreference } from '../../ui/MotionPreference';
import {
  createRun,
  EXTRACTION_SECONDS,
  pauseRun,
  resumeRun,
  SIMULATION_STEP_SECONDS,
  startRun,
  tickRun,
  type AsteroidRunState,
  type RunInput,
} from './simulation';
import {
  EMPTY_RECORD,
  parseMissionRecord,
  updateMissionRecord,
  type MissionRecord,
} from './records';

const RECORD_KEY = 'cosmos.odyssey.asteroid-run.record.v1';
const stars = [
  { x: 8, y: 8, size: 2, speed: 0.006 },
  { x: 18, y: 23, size: 1, speed: 0.012 },
  { x: 29, y: 14, size: 2, speed: 0.008 },
  { x: 43, y: 5, size: 1, speed: 0.014 },
  { x: 54, y: 28, size: 2, speed: 0.009 },
  { x: 68, y: 17, size: 1, speed: 0.013 },
  { x: 77, y: 7, size: 2, speed: 0.006 },
  { x: 92, y: 25, size: 1, speed: 0.011 },
  { x: 12, y: 44, size: 1, speed: 0.015 },
  { x: 36, y: 36, size: 2, speed: 0.007 },
  { x: 63, y: 48, size: 1, speed: 0.013 },
  { x: 86, y: 40, size: 2, speed: 0.008 },
  { x: 6, y: 68, size: 2, speed: 0.009 },
  { x: 24, y: 82, size: 1, speed: 0.014 },
  { x: 48, y: 73, size: 1, speed: 0.012 },
  { x: 72, y: 89, size: 2, speed: 0.006 },
  { x: 94, y: 66, size: 1, speed: 0.011 },
  { x: 39, y: 94, size: 2, speed: 0.007 },
];

function errorText(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function meterStyle(value: number, tone: 'energy' | 'integrity') {
  return [
    local.meterFill,
    {
      width: `${Math.max(0, Math.min(100, value))}%`,
      backgroundColor: tone === 'energy' ? color.ice : color.success,
    },
  ];
}

function Hud({ game }: { game: AsteroidRunState }) {
  return (
    <View style={local.hud}>
      <View style={local.hudLine}>
        <Text style={styles.code}>ENERGÍA</Text>
        <Text accessibilityLabel={`Energía ${Math.ceil(game.energy)} por ciento`} style={local.meterValue}>
          {Math.ceil(game.energy)}%
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Energía de la nave"
        accessibilityValue={{ min: 0, max: 100, now: Math.ceil(game.energy) }}
        style={local.meter}
      >
        <View style={meterStyle(game.energy, 'energy')} />
      </View>
      <View style={local.hudLine}>
        <Text style={styles.code}>INTEGRIDAD</Text>
        <Text accessibilityLabel={`Integridad ${Math.ceil(game.integrity)} por ciento`} style={local.meterValue}>
          {Math.ceil(game.integrity)}%
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Integridad de la nave"
        accessibilityValue={{ min: 0, max: 100, now: Math.ceil(game.integrity) }}
        style={local.meter}
      >
        <View style={meterStyle(game.integrity, 'integrity')} />
      </View>
      <View style={local.stats}>
        <View>
          <Text style={styles.codeMuted}>PUNTOS</Text>
          <Text style={local.statValue}>{game.score.toLocaleString('es')}</Text>
        </View>
        <View>
          <Text style={styles.codeMuted}>MUESTRAS</Text>
          <Text style={local.statValue}>{game.samples.toString().padStart(2, '0')}</Text>
        </View>
        <View>
          <Text style={styles.codeMuted}>DISTANCIA</Text>
          <Text style={local.statValue}>{Math.floor(game.distance).toLocaleString('es')} km</Text>
        </View>
      </View>
      <View style={local.progressTrack}>
        <View style={[local.progressFill, { width: `${(game.elapsed / EXTRACTION_SECONDS) * 100}%` }]} />
      </View>
      <View style={local.hudLine}>
        <Text style={styles.codeMuted}>RUTA A EXTRACCIÓN</Text>
        <Text style={styles.codeMuted}>{Math.max(0, Math.ceil(EXTRACTION_SECONDS - game.elapsed))} s</Text>
      </View>
    </View>
  );
}

function DirectionButton({
  label,
  glyph,
  onPressIn,
  onPressOut,
  onPress,
}: {
  label: string;
  glyph: string;
  onPressIn: () => void;
  onPressOut: () => void;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [local.directionButton, pressed && local.directionPressed]}
    >
      <Text style={local.directionGlyph}>{glyph}</Text>
    </Pressable>
  );
}

export default function Odyssey() {
  const pathname = usePathname();
  const isActive = useAnimationActive(pathname === '/odyssey');
  const reduceMotion = useMotionPreference().shouldReduceMotion;
  const [game, setGame] = useState(createRun);
  const [record, setRecord] = useState<MissionRecord>(EMPTY_RECORD);
  const [recordReady, setRecordReady] = useState(false);
  const [recordMessage, setRecordMessage] = useState('');
  const [fieldSize, setFieldSize] = useState({ width: 0, height: 0 });
  const inputRef = useRef<RunInput>({});
  const recordSaveKey = useRef('');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(RECORD_KEY)
      .then(raw => {
        if (!mounted) return;
        const loaded = parseMissionRecord(raw);
        setRecord(loaded.record);
        setRecordMessage(loaded.warning ?? '');
      })
      .catch(error => {
        if (mounted) setRecordMessage(`No se pudo leer el récord local: ${errorText(error)}`);
      })
      .finally(() => {
        if (mounted) setRecordReady(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useFocusEffect(useCallback(() => () => {
    inputRef.current = {};
    setGame(current => pauseRun(current));
  }, []));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        inputRef.current = {};
        setGame(current => pauseRun(current));
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (game.status !== 'running' || !isActive) return undefined;
    let frame = 0;
    let previous = 0;
    const advance = (timestamp: number) => {
      const delta = previous === 0 ? 1 / 60 : (timestamp - previous) / 1000;
      previous = timestamp;
      setGame(current => tickRun(current, inputRef.current, delta));
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [game.status, isActive]);

  useEffect(() => {
    if (!recordReady || (game.status !== 'won' && game.status !== 'lost')) return;
    const next = updateMissionRecord(record, game.score, game.samples);
    if (next === record) {
      recordSaveKey.current = '';
      return;
    }
    const saveKey = `${game.score}:${game.samples}`;
    if (recordSaveKey.current === saveKey) return;
    recordSaveKey.current = saveKey;
    AsyncStorage.setItem(RECORD_KEY, JSON.stringify(next))
      .then(() => {
        setRecord(next);
        setRecordMessage('Récord guardado en este dispositivo.');
      })
      .catch(error => setRecordMessage(`No se pudo guardar el récord local: ${errorText(error)}`));
  }, [game.samples, game.score, game.status, record, recordReady]);

  const start = () => {
    inputRef.current = {};
    setGame(current => startRun(current));
  };
  const restart = () => {
    inputRef.current = {};
    setGame(createRun(Date.now() | 0));
  };
  const changeDirection = (dx: number, dy: number) => {
    inputRef.current = { dx, dy };
  };

  return (
    <FeaturePage
      code="COSMOS ODYSSEY / MISIÓN 01"
      title="Asteroid Run"
      intro="Cruza el corredor de asteroides, conserva la nave y recupera muestras antes de la extracción."
    >
      <View style={local.missionHeader}>
        <View>
          <Text style={styles.code}>AR-01 / CINTURÓN PRINCIPAL</Text>
          <Text style={local.missionSub}>PILOTAJE DE PROXIMIDAD · DATOS LOCALES</Text>
        </View>
        <View style={local.liveTag}>
          <View style={[local.liveDot, game.status === 'running' && local.liveDotActive]} />
          <Text style={local.liveText}>{statusLabel(game.status)}</Text>
        </View>
      </View>

      <Hud game={game} />

      <View
        accessibilityRole="image"
        accessibilityLabel={`Campo de misión. Nave en ${Math.round(game.ship.x * 100)} por ciento horizontal, ${Math.round(game.ship.y * 100)} por ciento vertical. ${game.obstacles.length} asteroides y ${game.samplesInField.length} muestras visibles.`}
        onLayout={event => {
          const { width, height } = event.nativeEvent.layout;
          setFieldSize({ width, height });
        }}
        onTouchMove={event => {
          if (game.status !== 'running' || fieldSize.width === 0 || fieldSize.height === 0) return;
          inputRef.current = {
            x: event.nativeEvent.locationX / fieldSize.width,
            y: event.nativeEvent.locationY / fieldSize.height,
          };
        }}
        onTouchEnd={() => {
          inputRef.current = {};
        }}
        style={local.field}
      >
        <View pointerEvents="none" style={local.nebula} />
        {stars.map((star, index) => {
          const offset = reduceMotion ? 0 : game.elapsed * star.speed * 100;
          const top = (star.y + offset) % 100;
          return (
            <View
              key={index}
              pointerEvents="none"
              style={[
                local.star,
                {
                  left: `${star.x}%`,
                  top: `${top}%`,
                  width: star.size,
                  height: star.size,
                  opacity: 0.45 + (index % 4) * 0.12,
                },
              ]}
            />
          );
        })}
        <View pointerEvents="none" style={local.fieldMarkerTop}>
          <Text style={local.fieldMarkerText}>CORREDOR DE TRÁNSITO / 03</Text>
          <Text style={local.fieldMarkerText}>OBJETIVO: EXTRACCIÓN</Text>
        </View>
        {game.particles.map(particle => (
          <View
            key={`p-${particle.id}`}
            pointerEvents="none"
            style={[
              local.particle,
              {
                left: fieldSize.width * particle.x,
                top: fieldSize.height * particle.y,
                opacity: reduceMotion ? 0 : Math.max(0, particle.life / 0.45),
              },
            ]}
          />
        ))}
        {game.obstacles.map(obstacle => {
          const diameter = obstacle.radius * fieldSize.width * 2;
          return (
            <View
              key={obstacle.id}
              pointerEvents="none"
              style={[
                local.asteroid,
                {
                  left: fieldSize.width * obstacle.x - diameter / 2,
                  top: fieldSize.height * obstacle.y - diameter / 2,
                  width: diameter,
                  height: diameter,
                  borderRadius: diameter / 2,
                },
              ]}
            >
              <View style={local.asteroidFacet} />
            </View>
          );
        })}
        {game.samplesInField.map(sample => (
          <View
            key={`s-${sample.id}`}
            pointerEvents="none"
            style={[
              local.sample,
              {
                left: fieldSize.width * sample.x - 8,
                top: fieldSize.height * sample.y - 8,
              },
            ]}
          />
        ))}
        <View
          pointerEvents="none"
          style={[
            local.ship,
            {
              left: fieldSize.width * game.ship.x - 17,
              top: fieldSize.height * game.ship.y - 20,
            },
          ]}
        >
          <View style={local.shipWingLeft} />
          <View style={local.shipWingRight} />
          <View style={local.shipNose} />
          <View style={local.shipCore} />
          <View style={local.engineFlare} />
        </View>
        {(game.status === 'ready' || game.status === 'paused' || game.status === 'won' || game.status === 'lost') && (
          <View style={local.fieldOverlay}>
            <Text style={styles.code}>
              {game.status === 'ready'
                ? 'SISTEMAS EN ESPERA'
                : game.status === 'paused'
                  ? 'MISIÓN EN PAUSA'
                  : game.status === 'won'
                    ? 'EXTRACCIÓN COMPLETADA'
                    : 'MISIÓN INTERRUMPIDA'}
            </Text>
            <Text style={local.overlayTitle}>
              {game.status === 'ready'
                ? 'Corredor despejado.'
                : game.status === 'paused'
                  ? 'A la espera de piloto.'
                  : game.status === 'won'
                    ? 'Misión cumplida.'
                    : 'Integridad comprometida.'}
            </Text>
            {game.status === 'ready' && (
              <Text style={local.overlayText}>Desliza para pilotar. Las muestras restauran energía y suman puntos.</Text>
            )}
            {(game.status === 'won' || game.status === 'lost') && (
              <Text style={local.overlayText}>
                {game.score.toLocaleString('es')} puntos · {game.samples} muestras científicas
              </Text>
            )}
          </View>
        )}
      </View>

      <View style={local.controls}>
        {game.status === 'ready' && (
          <Pressable accessibilityRole="button" accessibilityLabel="Iniciar misión" onPress={start} style={styles.action}>
            <Text style={styles.actionText}>INICIAR MISIÓN</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
        {game.status === 'running' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pausar misión"
            onPress={() => {
              inputRef.current = {};
              setGame(current => pauseRun(current));
            }}
            style={styles.action}
          >
            <Text style={styles.actionText}>PAUSAR MISIÓN</Text>
            <Text style={styles.chevron}>Ⅱ</Text>
          </Pressable>
        )}
        {game.status === 'paused' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reanudar misión"
            onPress={() => setGame(current => resumeRun(current))}
            style={styles.action}
          >
            <Text style={styles.actionText}>REANUDAR</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
        {(game.status === 'won' || game.status === 'lost') && (
          <Pressable accessibilityRole="button" accessibilityLabel="Reiniciar misión" onPress={restart} style={styles.action}>
            <Text style={styles.actionText}>REINICIAR MISIÓN</Text>
            <Text style={styles.chevron}>↻</Text>
          </Pressable>
        )}
        {game.status === 'running' && (
          <View style={local.directionPad}>
            <View style={local.directionRow}>
              <DirectionButton
                label="Dirigir nave hacia arriba"
                glyph="↑"
                onPressIn={() => changeDirection(0, -1)}
                onPressOut={() => { inputRef.current = {}; }}
                onPress={() => setGame(current => tickRun(current, { dy: -1 }, SIMULATION_STEP_SECONDS))}
              />
            </View>
            <View style={local.directionRow}>
              <DirectionButton
                label="Dirigir nave a la izquierda"
                glyph="←"
                onPressIn={() => changeDirection(-1, 0)}
                onPressOut={() => { inputRef.current = {}; }}
                onPress={() => setGame(current => tickRun(current, { dx: -1 }, SIMULATION_STEP_SECONDS))}
              />
              <Text style={local.directionHint}>CONTROL TÁCTIL</Text>
              <DirectionButton
                label="Dirigir nave a la derecha"
                glyph="→"
                onPressIn={() => changeDirection(1, 0)}
                onPressOut={() => { inputRef.current = {}; }}
                onPress={() => setGame(current => tickRun(current, { dx: 1 }, SIMULATION_STEP_SECONDS))}
              />
            </View>
            <View style={local.directionRow}>
              <DirectionButton
                label="Dirigir nave hacia abajo"
                glyph="↓"
                onPressIn={() => changeDirection(0, 1)}
                onPressOut={() => { inputRef.current = {}; }}
                onPress={() => setGame(current => tickRun(current, { dy: 1 }, SIMULATION_STEP_SECONDS))}
              />
            </View>
          </View>
        )}
      </View>

      <View style={local.recordPanel}>
        <Text style={styles.code}>REGISTRO LOCAL / SIN CUENTA</Text>
        <Text style={local.recordValue}>{record.bestScore.toLocaleString('es')} PTS</Text>
        <Text style={local.recordDetail}>MEJOR RUTA · {record.bestSamples} MUESTRAS</Text>
        {!!recordMessage && <Text accessibilityRole="alert" style={local.recordMessage}>{recordMessage}</Text>}
      </View>
      <Text style={local.disclaimer}>
        Las velocidades y el campo son una simulación de juego, no una predicción orbital científica.
      </Text>
    </FeaturePage>
  );
}

function statusLabel(status: AsteroidRunState['status']) {
  if (status === 'ready') return 'LISTA';
  if (status === 'running') return 'EN CURSO';
  if (status === 'paused') return 'PAUSA';
  if (status === 'won') return 'COMPLETADA';
  return 'INTERRUMPIDA';
}

const local = StyleSheet.create({
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
  },
  missionSub: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.7,
    marginTop: 4,
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: color.line,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.muted,
  },
  liveDotActive: {
    backgroundColor: color.success,
  },
  liveText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
  },
  hud: {
    gap: 6,
    padding: space.md,
    borderLeftWidth: 2,
    borderLeftColor: color.ice,
    backgroundColor: '#0A1220',
  },
  hudLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meterValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
  },
  meter: {
    height: 4,
    overflow: 'hidden',
    backgroundColor: '#27364D',
  },
  meterFill: {
    height: '100%',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: space.xs,
  },
  statValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: typeScale.body,
    marginTop: 3,
  },
  progressTrack: {
    height: 2,
    backgroundColor: '#26364C',
    marginTop: space.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: color.ice,
  },
  field: {
    width: '100%',
    maxWidth: 480,
    aspectRatio: 0.72,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#58718C',
    backgroundColor: '#050A13',
  },
  nebula: {
    position: 'absolute',
    width: '130%',
    height: '75%',
    top: '12%',
    left: '-15%',
    backgroundColor: '#253F6B22',
    borderRadius: 300,
  },
  star: {
    position: 'absolute',
    borderRadius: 4,
    backgroundColor: '#CFEDFF',
  },
  fieldMarkerTop: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  fieldMarkerText: {
    color: '#A6C0DA',
    fontFamily: font.mono,
    fontSize: 7,
  },
  asteroid: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#857563',
    borderWidth: 1,
    borderColor: '#D5B77E',
    shadowColor: '#D5B77E',
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  asteroidFacet: {
    width: '35%',
    height: '35%',
    borderRadius: 20,
    backgroundColor: '#4A4850',
    transform: [{ translateX: 2 }, { translateY: -2 }],
  },
  sample: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#D7F9FF',
    backgroundColor: '#63D8FF88',
    borderRadius: 3,
    transform: [{ rotate: '45deg' }],
    shadowColor: color.ice,
    shadowOpacity: 0.8,
    shadowRadius: 9,
  },
  particle: {
    position: 'absolute',
    width: 3,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#63D8FF',
  },
  ship: {
    position: 'absolute',
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shipNose: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 25,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#D9F5FF',
  },
  shipCore: {
    position: 'absolute',
    top: 14,
    width: 10,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#63D8FF',
    borderWidth: 1,
    borderColor: '#F3FCFF',
  },
  shipWingLeft: {
    position: 'absolute',
    top: 20,
    left: 1,
    width: 12,
    height: 9,
    backgroundColor: '#4777FF',
    transform: [{ skewY: '-22deg' }],
  },
  shipWingRight: {
    position: 'absolute',
    top: 20,
    right: 1,
    width: 12,
    height: 9,
    backgroundColor: '#4777FF',
    transform: [{ skewY: '22deg' }],
  },
  engineFlare: {
    position: 'absolute',
    bottom: 1,
    width: 4,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#FFC86B',
  },
  fieldOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    backgroundColor: '#050A13C9',
    gap: space.sm,
  },
  overlayTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 24,
    textAlign: 'center',
  },
  overlayText: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
    lineHeight: 20,
    textAlign: 'center',
  },
  controls: {
    gap: space.sm,
  },
  directionPad: {
    alignItems: 'center',
    gap: 3,
    paddingTop: space.xs,
  },
  directionRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  directionButton: {
    width: layout.minimumTouchTarget,
    height: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#101827',
  },
  directionPressed: {
    borderColor: color.ice,
    backgroundColor: '#18253D',
  },
  directionGlyph: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 20,
  },
  directionHint: {
    width: 104,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    textAlign: 'center',
  },
  recordPanel: {
    gap: 4,
    padding: space.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: color.line,
    backgroundColor: '#0A1220',
  },
  recordValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 25,
    marginTop: 4,
  },
  recordDetail: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
  },
  recordMessage: {
    color: color.warning,
    fontFamily: font.regular,
    fontSize: typeScale.micro,
    lineHeight: 16,
  },
  disclaimer: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.micro,
    lineHeight: 17,
  },
});
