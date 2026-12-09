import AsyncStorage from "@react-native-async-storage/async-storage";

import { BossHud } from "./BossHud";

import { AbilityHud } from "./AbilityHud";

import { activateQuantumBlast } from "./simulation";

import { PowerupHud } from "./PowerupHud";

import {
  settleBattle,
  getShipSkin,
  loadProgress,
  type ShipSkin,
} from "./progression";

import { createUpgradeLevels, type UpgradeLevels } from "./upgrades";

import { useFocusEffect, usePathname, useRouter } from "expo-router";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  AppState,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { color, font } from "../../design/theme";
import { useAnimationActive } from "../../ui/useAnimationActive";
import { useMotionPreference } from "../../ui/MotionPreference";

import { OdysseyScene } from "./OdysseyScene";
import { useOdysseyEngine } from "./useOdysseyEngine";
import { useOdysseyAudio } from "./useOdysseyAudio";
import { useOdysseyHaptics } from "./useOdysseyHaptics";

import {
  createRun,
  pauseRun,
  resumeRun,
  startRun,
  type AsteroidRunState,
} from "./simulation";

import {
  EMPTY_RECORD,
  parseMissionRecord,
  updateMissionRecord,
  type MissionRecord,
} from "./records";

const RECORD_KEY = "cosmos.odyssey.asteroid-run.record.v1";

const SHIP_MARGIN = 0.12;

/* =========================================
   UTILIDADES
========================================= */

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));

  return (
    String(Math.floor(value / 60)).padStart(2, "0") +
    ":" +
    String(value % 60).padStart(2, "0")
  );
}

/* =========================================
   INDICADORES
========================================= */

function Meter({
  label,
  value,
  maxValue = 100,
  tone,
}: {
  label: string;
  value: number;
  maxValue?: number;
  tone: string;
}) {
  const maximum = Math.max(1, maxValue);

  const current = clamp(value, 0, maximum);

  const percentage = (current / maximum) * 100;

  const critical = percentage <= 25;

  return (
    <View
      style={local.meter}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 0,
        max: maximum,
        now: Math.ceil(current),
      }}
    >
      <View style={local.meterHeader}>
        <Text style={local.micro}>{label}</Text>

        <Text
          style={[
            local.meterValue,
            critical && {
              color: color.danger,
            },
          ]}
        >
          {Math.ceil(current)}/{maximum}
        </Text>
      </View>

      <View style={local.meterTrack}>
        <View
          style={[
            local.meterFill,
            {
              width: `${percentage}%`,

              backgroundColor: critical ? color.danger : tone,
            },
          ]}
        />
      </View>
    </View>
  );
}

/* =========================================
   HUD DE COMBATE
========================================= */

function BattleHud({
  game,
  onPause,
}: {
  game: AsteroidRunState;
  onPause: () => void;
}) {
  return (
    <View style={local.hud}>
      <View style={local.hudTop}>
        {/* Puntuación */}

        <View style={local.stat}>
          <Text style={local.micro}>PUNTOS</Text>

          <Text style={local.statValue}>{game.score}</Text>
        </View>

        {/* Oleada */}

        <View style={local.stat}>
          <Text style={local.micro}>OLEADA</Text>

          <Text style={local.statValue}>
            {String(game.combat.wave).padStart(2, "0")}
          </Text>
        </View>

        {/* Monedas */}

        <View style={local.stat}>
          <Text style={local.micro}>MONEDAS</Text>

          <Text style={[local.statValue, { color: "#F2C879" }]}>
            {game.combat.collectedCoins}
          </Text>
        </View>

        {/* Pausa */}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pausar misión"
          disabled={game.status !== "running"}
          onPress={onPause}
          style={({ pressed }) => [
            local.pauseButton,

            pressed && local.pressed,

            game.status !== "running" && local.disabled,
          ]}
        >
          <View style={local.pauseLine} />

          <View style={local.pauseLine} />
        </Pressable>
      </View>

      {/* Integridad y escudo dinámicos */}

      <View style={local.meters}>
        <Meter
          label="INTEGRIDAD"
          value={game.integrity}
          maxValue={game.maxIntegrity}
          tone={color.success}
        />

        <Meter
          label="ESCUDO"
          value={game.energy}
          maxValue={game.maxEnergy}
          tone="#AE85FF"
        />
      </View>

      {/* Información de combate */}

      <View style={local.combatInfo}>
        <Text style={[local.micro, { color: color.ice }]}>
          LÁSER NIVEL {game.combat.weaponLevel}
        </Text>

        <Text style={local.micro}>BAJAS {game.combat.kills}</Text>

        <Text style={local.micro}>{formatTime(game.elapsed)}</Text>
      </View>
    </View>
  );
}

/* =========================================
   BOTONES DEL JUEGO
========================================= */

function GameButton({
  title,
  onPress,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        local.button,

        secondary ? local.secondaryButton : local.primaryButton,

        disabled && local.disabled,

        pressed && local.pressed,
      ]}
    >
      <Text style={[local.buttonText, secondary && local.secondaryButtonText]}>
        {title}
      </Text>
    </Pressable>
  );
}

/* =========================================
   MENÚ SUPERPUESTO
========================================= */

function BattleOverlay({
  game,
  shipReady,
  onStart,
  onResume,
  onRestart,
  onExit,
}: {
  game: AsteroidRunState;
  shipReady: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}) {
  if (game.status === "running") {
    return null;
  }

  const ready = game.status === "ready";

  const paused = game.status === "paused";

  const won = game.status === "won";

  const finished = !ready && !paused;

  const tone = won ? color.success : finished ? color.danger : color.ice;

  const title = ready
    ? "Odyssey: Survival"
    : paused
      ? "Misión pausada"
      : won
        ? "Misión completada"
        : "Nave destruida";

  const description = ready
    ? "Pilota tu nave, elimina enemigos, recoge monedas y mejora tu armamento. ¿Cuánto tiempo podrás sobrevivir?"
    : paused
      ? "Tu expedición está en espera."
      : won
        ? "La misión se completó correctamente."
        : "Tu nave ha sido destruida. Mejora tu estrategia y vuelve al combate.";

  return (
    <View style={local.overlay}>
      <View style={local.overlayCard}>
        {/* Identificación */}

        <View style={[local.overlayIcon, { borderColor: tone }]}>
          <Text style={[local.overlaySymbol, { color: tone }]}>
            {ready ? "◇" : paused ? "Ⅱ" : won ? "✓" : "!"}
          </Text>
        </View>

        <Text style={[local.overlayCode, { color: tone }]}>
          COSMOS / ODYSSEY
        </Text>

        <Text style={local.overlayTitle}>{title}</Text>

        <Text style={local.overlayDescription}>{description}</Text>

        {/* Resultados de partida */}

        {finished && (
          <View style={local.result}>
            <Text style={local.micro}>PUNTUACIÓN FINAL</Text>

            <Text style={[local.resultScore, { color: tone }]}>
              {game.score}
            </Text>

            <View style={local.resultRow}>
              <View style={local.resultItem}>
                <Text style={local.resultValue}>{game.combat.kills}</Text>

                <Text style={local.micro}>ENEMIGOS</Text>
              </View>

              <View style={local.resultItem}>
                <Text style={[local.resultValue, { color: "#F2C879" }]}>
                  +{game.combat.collectedCoins}
                </Text>

                <Text style={local.micro}>MONEDAS</Text>
              </View>
            </View>

            <View style={local.resultRow}>
              <View style={local.resultItem}>
                <Text style={local.resultValue}>{game.combat.wave}</Text>

                <Text style={local.micro}>OLEADA</Text>
              </View>

              <View style={local.resultItem}>
                <Text style={local.resultValue}>
                  {formatTime(game.elapsed)}
                </Text>

                <Text style={local.micro}>SUPERVIVENCIA</Text>
              </View>
            </View>
          </View>
        )}

        {/* Controles */}

        <View style={local.overlayActions}>
          <GameButton
            title={
              ready
                ? shipReady
                  ? "Iniciar misión"
                  : "Preparando sistemas..."
                : paused
                  ? "Continuar"
                  : shipReady
                    ? "Jugar de nuevo"
                    : "Preparando sistemas..."
            }
            disabled={!paused && !shipReady}
            onPress={ready ? onStart : paused ? onResume : onRestart}
          />

          {paused && (
            <GameButton
              title="Reiniciar misión"
              onPress={onRestart}
              disabled={!shipReady}
              secondary
            />
          )}

          <GameButton title="Volver al menú" onPress={onExit} secondary />
        </View>
      </View>
    </View>
  );
}

/* =========================================
   PANTALLA DE COMBATE
========================================= */

export default function Odyssey() {
  const router = useRouter();

  const pathname = usePathname();

  const isActive = useAnimationActive(pathname === "/odyssey/battle");

  const reduceMotion = useMotionPreference().shouldReduceMotion;

  /* Nave equipada */

  const [equippedShip, setEquippedShip] = useState<ShipSkin>(() =>
    getShipSkin("cosmos"),
  );

  const [shipReady, setShipReady] = useState(false);

  /* Mejoras permanentes */

  const [permanentUpgrades, setPermanentUpgrades] =
    useState<UpgradeLevels>(createUpgradeLevels);

  /* Motor del juego */

  const { game, setGame, scene, stateRef, inputRef } =
    useOdysseyEngine(isActive);

  /* Audio y vibración */

  useOdysseyAudio(game, isActive);

  useOdysseyHaptics(game, isActive);

  /* Dimensiones del escenario */

  const [fieldSize, setFieldSize] = useState({
    width: 0,
    height: 0,
  });

  /* Récords */

  const [record, setRecord] = useState<MissionRecord>(EMPTY_RECORD);

  const [recordReady, setRecordReady] = useState(false);

  const recordSaveKey = useRef("");

  const runId = useRef("");

  /* Control táctil */

  const dragOrigin = useRef({
    pageX: 0,
    shipX: 0.5,
  });

  const running = game.status === "running";

  const stopPiloting = useCallback(() => {
    inputRef.current = {};
  }, [inputRef]);

  /* =========================================
     RECUPERAR CONFIGURACIÓN DE COMBATE
  ========================================= */

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      setShipReady(false);

      loadProgress()
        .then((progress) => {
          if (!mounted) return;

          setEquippedShip(getShipSkin(progress.equippedShip));

          setPermanentUpgrades(progress.upgrades ?? createUpgradeLevels());
        })
        .catch((error) => {
          if (!mounted) return;

          console.warn("No se pudo recuperar la configuración:", error);

          setEquippedShip(getShipSkin("cosmos"));

          setPermanentUpgrades(createUpgradeLevels());
        })
        .finally(() => {
          if (mounted) {
            setShipReady(true);
          }
        });

      return () => {
        mounted = false;
      };
    }, []),
  );

  /* =========================================
     RECUPERAR RÉCORD LOCAL
  ========================================= */

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(RECORD_KEY)
      .then((raw) => {
        if (!mounted) return;

        const loaded = parseMissionRecord(raw);

        setRecord(loaded.record);
      })
      .catch((error) => {
        console.warn("No se pudo recuperar el récord:", error);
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
     GUARDAR RÉCORD AL FINALIZAR
  ========================================= */

  useEffect(() => {
    if (!recordReady) return;

    if (game.status !== "won" && game.status !== "lost") {
      return;
    }

    const key = `${runId.current}:${game.score}:${game.samples}`;

    if (recordSaveKey.current === key) {
      return;
    }

    recordSaveKey.current = key;

    const next = updateMissionRecord(record, game.score, game.samples);

    setRecord(next);

    AsyncStorage.setItem(RECORD_KEY, JSON.stringify(next)).catch((error) => {
      recordSaveKey.current = "";

      console.warn("No se pudo guardar el récord:", error);
    });
  }, [game.status, game.score, game.samples, record, recordReady]);

  /* =========================================
     GUARDAR RECOMPENSAS DE COMBATE
  ========================================= */

  useEffect(() => {
    if (game.status !== "lost" && game.status !== "won") {
      return;
    }

    if (!runId.current) {
      return;
    }

    settleBattle({
      runId: runId.current,

      coins: game.combat.collectedCoins,

      kills: game.combat.kills,

      score: game.score,

      wave: game.combat.wave,

      elapsed: game.elapsed,
    }).catch((error) => {
      console.warn("No se pudieron guardar las recompensas:", error);
    });
  }, [
    game.status,
    game.combat.collectedCoins,
    game.combat.kills,
    game.combat.wave,
    game.score,
    game.elapsed,
  ]);

  /* =========================================
     PAUSAR AL ABANDONAR LA PANTALLA
  ========================================= */

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopPiloting();

        setGame((current) => pauseRun(current));
      };
    }, [stopPiloting, setGame]),
  );

  /* =========================================
     PAUSAR AL MINIMIZAR LA APLICACIÓN
  ========================================= */

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        stopPiloting();

        setGame((current) => pauseRun(current));
      }
    });

    return () => subscription.remove();
  }, [stopPiloting, setGame]);

  /* =========================================
     CONTROLES DE PARTIDA
  ========================================= */

  const pause = useCallback(() => {
    stopPiloting();

    setGame((current) => pauseRun(current));
  }, [stopPiloting, setGame]);

  const exit = useCallback(() => {
    pause();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("./");
    }
  }, [pause, router]);

  /* =========================================
     BOTÓN FÍSICO DE RETROCESO
  ========================================= */

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          if (stateRef.current.status === "running") {
            pause();

            return true;
          }

          exit();

          return true;
        },
      );

      return () => subscription.remove();
    }, [stateRef, pause, exit]),
  );

  /* =========================================
     INICIAR NUEVA PARTIDA
  ========================================= */

  function activateQuantum() {
    setGame((current) => activateQuantumBlast(current));
  }

  function start() {
    if (!shipReady) return;

    stopPiloting();

    recordSaveKey.current = "";

    runId.current = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const newRun = createRun(Date.now() | 0, permanentUpgrades);

    setGame(startRun(newRun));
  }

  /* =========================================
     CONTINUAR PARTIDA
  ========================================= */

  function resume() {
    stopPiloting();

    setGame((current) => resumeRun(current));
  }

  /* =========================================
     REINICIAR PARTIDA
  ========================================= */

  function restart() {
    if (!shipReady) return;

    stopPiloting();

    recordSaveKey.current = "";

    runId.current = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const newRun = createRun(Date.now() | 0, permanentUpgrades);

    setGame(startRun(newRun));
  }

  /* =========================================
     INTERFAZ SIN SCROLL
  ========================================= */

  return (
    <SafeAreaView
      edges={["top", "bottom", "left", "right"]}
      style={local.screen}
    >
      {/* HUD */}

      <BattleHud game={game} onPause={pause} />

      {/* Campo de combate */}

      <View
        testID="odyssey-field"
        style={local.field}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;

          setFieldSize((previous) => {
            if (previous.width === width && previous.height === height) {
              return previous;
            }

            return {
              width,
              height,
            };
          });
        }}
        accessible={running}
        accessibilityRole={running ? "adjustable" : undefined}
        accessibilityLabel="Campo de combate. Desliza para mover la nave."
        accessibilityActions={
          running
            ? [
                {
                  name: "increment",
                  label: "Mover a la derecha",
                },
                {
                  name: "decrement",
                  label: "Mover a la izquierda",
                },
              ]
            : []
        }
        onAccessibilityAction={(event) => {
          if (!running) return;

          const action = event.nativeEvent.actionName;

          if (action !== "increment" && action !== "decrement") {
            return;
          }

          const direction = action === "increment" ? 1 : -1;

          inputRef.current = {
            x: clamp(
              stateRef.current.ship.x + direction * 0.12,

              SHIP_MARGIN,

              1 - SHIP_MARGIN,
            ),
          };
        }}
        onStartShouldSetResponder={() => running}
        onMoveShouldSetResponder={() => running}
        onResponderGrant={(event) => {
          if (!running) return;

          dragOrigin.current = {
            pageX: event.nativeEvent.pageX,

            shipX: stateRef.current.ship.x,
          };

          inputRef.current = {
            x: stateRef.current.ship.x,
          };
        }}
        onResponderMove={(event) => {
          if (!running || fieldSize.width <= 0) {
            return;
          }

          const delta = event.nativeEvent.pageX - dragOrigin.current.pageX;

          inputRef.current = {
            x: clamp(
              dragOrigin.current.shipX + delta / fieldSize.width,

              SHIP_MARGIN,

              1 - SHIP_MARGIN,
            ),
          };
        }}
        onResponderRelease={stopPiloting}
        onResponderTerminate={stopPiloting}
        onResponderTerminationRequest={() => false}
      >
        {/* Renderizado Skia */}

        {shipReady && fieldSize.width > 0 && fieldSize.height > 0 && (
          <OdysseyScene
            scene={scene}
            width={fieldSize.width}
            height={fieldSize.height}
            reduceMotion={reduceMotion}
            ship={equippedShip}
          />
        )}
        {running && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 32,
              left: 0,
              right: 0,
            }}
          >
            <PowerupHud game={game} />
          </View>
        )}

        {/* Información del escenario */}

        <View pointerEvents="none" style={local.fieldHeader}>
          <Text style={local.fieldCode}>AR–01 / CINTURÓN PRINCIPAL</Text>

          <Text style={local.fieldCode}>LIVE</Text>
        </View>

        {running && <BossHud combat={game.combat} />}

        {/* Alerta de impacto */}

        {running && game.collisionCooldown > 0.45 && (
          <View pointerEvents="none" style={local.damageAlert}>
            <Text style={local.damageText}>IMPACTO DETECTADO</Text>
          </View>
        )}

        {/* Guía de pilotaje */}

        {running && (
          <View pointerEvents="none" style={local.fieldFooter}>
            <View style={local.guideLine} />

            <Text style={local.guideText}>DESLIZA PARA PILOTAR</Text>

            <View style={local.guideLine} />
          </View>
        )}
      </View>

      {running && (
        <AbilityHud ability={game.ability} onActivate={activateQuantum} />
      )}
      {/* Menús superpuestos */}

      <BattleOverlay
        game={game}
        shipReady={shipReady}
        onStart={start}
        onResume={resume}
        onRestart={restart}
        onExit={exit}
      />
    </SafeAreaView>
  );
}

/* =========================================
   ESTILOS
========================================= */

const local = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#050810",
  },

  /* HUD */

  hud: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: "#0A101C",
    borderBottomWidth: 1,
    borderBottomColor: "#537DFF44",
  },

  hudTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  stat: {
    flex: 1,
    gap: 4,
  },

  micro: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.6,
  },

  statValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 21,
  },

  /* Botón de pausa */

  pauseButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: color.panel,
    borderWidth: 1,
    borderColor: color.line,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },

  pauseLine: {
    width: 4,
    height: 17,
    borderRadius: 2,
    backgroundColor: color.ice,
  },

  disabled: {
    opacity: 0.35,
  },

  /* Indicadores */

  meters: {
    flexDirection: "row",
    gap: 14,
  },

  combatInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  meter: {
    flex: 1,
    gap: 6,
  },

  meterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },

  meterValue: {
    color: color.text,
    fontFamily: font.mono,
    fontSize: 10,
  },

  meterTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "#233249",
    overflow: "hidden",
  },

  meterFill: {
    height: "100%",
    borderRadius: 3,
  },

  /* Campo de combate */

  field: {
    flex: 1,
    width: "100%",
    backgroundColor: "#050810",
    overflow: "hidden",
    position: "relative",
  },

  fieldHeader: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  fieldCode: {
    color: "#81DFFF88",
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  fieldFooter: {
    position: "absolute",
    bottom: 14,
    left: 24,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  guideLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#81DFFF33",
  },

  guideText: {
    color: "#81DFFF88",
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
  },

  /* Alerta de daño */

  damageAlert: {
    position: "absolute",
    top: "18%",
    alignSelf: "center",
    backgroundColor: "#FF667A22",
    borderColor: "#FF667A88",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  damageText: {
    color: color.danger,
    fontFamily: font.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
  },

  /* Menús superpuestos */

  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#030711D9",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  overlayCard: {
    width: "100%",
    maxWidth: 380,
    padding: 24,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#537DFF55",
    backgroundColor: "#0A1222",
    alignItems: "center",
    gap: 12,
  },

  overlayIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: "#537DFF15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },

  overlaySymbol: {
    fontSize: 32,
    fontFamily: font.bold,
  },

  overlayCode: {
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 2,
  },

  overlayTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 28,
    textAlign: "center",
    letterSpacing: -1,
  },

  overlayDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },

  overlayActions: {
    width: "100%",
    gap: 10,
    marginTop: 10,
  },

  /* Botones */

  button: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  primaryButton: {
    backgroundColor: "#193B65",
    borderColor: "#537DFF",
  },

  secondaryButton: {
    backgroundColor: "#101A2C",
    borderColor: "#233249",
  },

  buttonText: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 15,
  },

  secondaryButtonText: {
    color: color.muted,
  },

  pressed: {
    opacity: 0.7,
  },

  /* Resultados */

  result: {
    width: "100%",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
  },

  resultScore: {
    fontFamily: font.bold,
    fontSize: 48,
  },

  resultRow: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },

  resultItem: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    backgroundColor: color.panel,
    gap: 4,
  },

  resultValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 21,
  },
});
