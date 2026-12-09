import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";

import {
  color,
  font,
} from "../../design/theme";

import { FeaturePage } from "../../ui/FeaturePage";

import { usePlayerProgress } from "./usePlayerProgress";

import { SHIP_SKINS } from "./progression";

import {
  MAX_UPGRADE_LEVEL,
  UPGRADES,
} from "./upgrades";

import {
  MISSIONS,
  getMissionStatus,
} from "./missions";

function formatTime(seconds: number) {
  const value = Math.max(
    0,
    Math.floor(seconds),
  );

  return (
    String(Math.floor(value / 60)).padStart(2, "0") +
    ":" +
    String(value % 60).padStart(2, "0")
  );
}

function formatNumber(value: number) {
  return value.toLocaleString("es-CO");
}

function ProgressMeter({
  label,
  value,
  maximum,
  tone,
}: {
  label: string;
  value: number;
  maximum: number;
  tone: string;
}) {
  const percentage = Math.min(
    100,
    (value / Math.max(1, maximum)) * 100,
  );

  return (
    <View style={styles.meter}>
      <View style={styles.meterHeader}>
        <Text style={styles.meterLabel}>
          {label}
        </Text>

        <Text
          style={[
            styles.meterValue,
            { color: tone },
          ]}
        >
          {value} / {maximum}
        </Text>
      </View>

      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{
          min: 0,
          max: maximum,
          now: Math.min(value, maximum),
        }}
        style={styles.track}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: tone,
            },
          ]}
        />
      </View>
    </View>
  );
}

export default function Records() {
  const router = useRouter();

  const {
    progress,
    loading,
    error,
  } = usePlayerProgress();

  const completedMissions = MISSIONS.filter(
    mission =>
      getMissionStatus(mission, progress).completed,
  ).length;

  const upgradeLevels = UPGRADES.reduce(
    (total, upgrade) =>
      total + progress.upgrades[upgrade.id],
    0,
  );

  const stats = [
    {
      label: "MEJOR OLEADA",
      value: String(progress.bestWave).padStart(2, "0"),
      symbol: "△",
      tone: "#AE85FF",
    },
    {
      label: "SUPERVIVENCIA",
      value: formatTime(progress.bestSurvival),
      symbol: "◷",
      tone: "#81DFFF",
    },
    {
      label: "ENEMIGOS ELIMINADOS",
      value: formatNumber(progress.totalKills),
      symbol: "⌖",
      tone: "#FF667A",
    },
    {
      label: "PARTIDAS COMPLETADAS",
      value: formatNumber(progress.totalGames),
      symbol: "◎",
      tone: "#75DFB5",
    },
    {
      label: "MONEDAS OBTENIDAS",
      value: formatNumber(progress.lifetimeCoins),
      symbol: "C",
      tone: "#F2C879",
    },
    {
      label: "FLOTA DESBLOQUEADA",
      value:
        `${progress.ownedShips.length} / ${SHIP_SKINS.length}`,
      symbol: "◇",
      tone: "#81DFFF",
    },
  ];

  return (
    <FeaturePage
      code="COSMOS / ODYSSEY / TELEMETRÍA"
      title="Récords"
      intro="Tu trayectoria entre las estrellas. Cada combate deja una huella."
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.back}
      >
        <Text style={styles.backText}>
          ← VOLVER A ODYSSEY
        </Text>
      </Pressable>

      {error && (
        <Text
          accessibilityRole="alert"
          style={styles.error}
        >
          {error}
        </Text>
      )}

      {/* Récord principal */}

      <View style={styles.hero}>
        <View
          pointerEvents="none"
          style={styles.orbitOuter}
        />

        <View
          pointerEvents="none"
          style={styles.orbitInner}
        />

        <View style={styles.heroHeader}>
          <Text style={styles.micro}>
            RÉCORD PERSONAL
          </Text>

          <Text style={styles.heroSymbol}>
            ★
          </Text>
        </View>

        <Text style={styles.heroScore}>
          {loading
            ? "—"
            : formatNumber(progress.bestScore)}
        </Text>

        <Text style={styles.heroLabel}>
          PUNTUACIÓN MÁXIMA REGISTRADA
        </Text>

        <View style={styles.heroFooter}>
          <View style={styles.statusDot} />

          <Text style={styles.micro}>
            REGISTRO DE COMBATE LOCAL
          </Text>
        </View>
      </View>

      {/* Estadísticas */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Estadísticas de combate
        </Text>

        <Text style={styles.micro}>
          DATA / 01
        </Text>
      </View>

      <View style={styles.grid}>
        {stats.map(stat => (
          <View
            key={stat.label}
            style={[
              styles.statCard,
              {
                borderColor: `${stat.tone}33`,
              },
            ]}
          >
            <Text
              style={[
                styles.statSymbol,
                { color: stat.tone },
              ]}
            >
              {stat.symbol}
            </Text>

            <Text
              style={[
                styles.statValue,
                { color: stat.tone },
              ]}
            >
              {loading ? "—" : stat.value}
            </Text>

            <Text style={styles.statLabel}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Progreso general */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Progreso del piloto
        </Text>

        <Text style={styles.micro}>
          DATA / 02
        </Text>
      </View>

      <View style={styles.progressPanel}>
        {loading ? (
          <Text style={styles.meterLabel}>
            Recuperando progreso...
          </Text>
        ) : (
          <>
            <ProgressMeter
              label="Misiones completadas"
              value={completedMissions}
              maximum={MISSIONS.length}
              tone="#75DFB5"
            />

            <ProgressMeter
              label="Recompensas reclamadas"
              value={progress.claimedMissions.length}
              maximum={MISSIONS.length}
              tone="#F2C879"
            />

            <ProgressMeter
              label="Armamento permanente"
              value={upgradeLevels}
              maximum={
                UPGRADES.length * MAX_UPGRADE_LEVEL
              }
              tone="#AE85FF"
            />

            <ProgressMeter
              label="Colección de naves"
              value={progress.ownedShips.length}
              maximum={SHIP_SKINS.length}
              tone="#81DFFF"
            />
          </>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/odyssey/battle")}
        disabled={loading}
        style={({ pressed }) => [
          styles.playButton,
          pressed && { opacity: 0.75 },
          loading && { opacity: 0.5 },
        ]}
      >
        <View>
          <Text style={styles.playTitle}>
            Supera tus límites
          </Text>

          <Text style={styles.playSubtitle}>
            INICIAR NUEVA EXPEDICIÓN
          </Text>
        </View>

        <Text style={styles.playArrow}>
          ↗
        </Text>
      </Pressable>

      <Text style={styles.footer}>
        COSMOS / ARCHIVO DE TELEMETRÍA
      </Text>
    </FeaturePage>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: "flex-start",
    minHeight: 48,
    justifyContent: "center",
  },

  backText: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  hero: {
    padding: 22,
    gap: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F2C87944",
    backgroundColor: "#101625",
    overflow: "hidden",
  },

  orbitOuter: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1,
    borderColor: "#F2C87912",
    right: -80,
    top: -90,
  },

  orbitInner: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    borderColor: "#F2C87918",
    right: -45,
    top: -55,
  },

  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  heroSymbol: {
    color: "#F2C879",
    fontSize: 32,
  },

  heroScore: {
    fontFamily: font.bold,
    fontSize: 46,
    letterSpacing: -1.5,
    color: "#F2C879",
  },

  heroLabel: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.muted,
    letterSpacing: 0.5,
  },

  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: 14,
    marginTop: 6,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  micro: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: 18,
    color: color.text,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  statCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 132,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: color.panel,
  },

  statSymbol: {
    fontSize: 25,
  },

  statValue: {
    fontFamily: font.bold,
    fontSize: 26,
    letterSpacing: -0.5,
  },

  statLabel: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.muted,
    lineHeight: 15,
  },

  progressPanel: {
    padding: 18,
    gap: 20,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 16,
    backgroundColor: color.panel,
  },

  meter: {
    gap: 10,
  },

  meterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  meterLabel: {
    fontFamily: font.regular,
    fontSize: 13,
    color: color.text,
  },

  meterValue: {
    fontFamily: font.monoMedium,
    fontSize: 12,
  },

  track: {
    height: 5,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: color.line,
  },

  fill: {
    height: "100%",
    borderRadius: 6,
  },

  playButton: {
    minHeight: 76,
    padding: 16,
    borderWidth: 1,
    borderColor: "#537DFF",
    borderRadius: 14,
    backgroundColor: "#193B65",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  playTitle: {
    fontFamily: font.bold,
    fontSize: 18,
    color: color.text,
  },

  playSubtitle: {
    marginTop: 5,
    fontFamily: font.mono,
    fontSize: 9,
    color: color.ice,
  },

  playArrow: {
    fontSize: 26,
    color: color.ice,
  },

  error: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FF667A12",
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 13,
  },

  footer: {
    textAlign: "center",
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    paddingVertical: 12,
  },
});