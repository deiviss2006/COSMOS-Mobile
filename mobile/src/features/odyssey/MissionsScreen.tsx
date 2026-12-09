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

import {
  MISSIONS,
  getMissionStatus,
} from "./missions";

import { usePlayerProgress } from "./usePlayerProgress";

export default function Missions() {
  const router = useRouter();

  const {
    progress,
    loading,
    busy,
    error,
    claim,
  } = usePlayerProgress();

  const missions = MISSIONS.map(mission => ({
    ...mission,
    ...getMissionStatus(mission, progress),
  }));

  const completed = missions.filter(
    mission => mission.completed,
  ).length;

  const claimed = missions.filter(
    mission => mission.claimed,
  ).length;

  const available = missions.filter(
    mission => mission.claimable,
  ).length;

  const percentage =
    (completed / MISSIONS.length) * 100;

  return (
    <FeaturePage
      code="COSMOS / ODYSSEY / OPERACIONES"
      title="Misiones"
      intro="Cada expedición cuenta. Completa objetivos y obtén nuevas recompensas."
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

      {/* Resumen general */}

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.micro}>
              OPERACIONES COMPLETADAS
            </Text>

            <Text style={styles.summaryValue}>
              {loading ? "—" : completed}

              <Text style={styles.total}>
                {" / "}{MISSIONS.length}
              </Text>
            </Text>
          </View>

          <View style={styles.wallet}>
            <Text style={styles.micro}>
              SALDO DISPONIBLE
            </Text>

            <Text style={styles.coins}>
              {loading
                ? "—"
                : progress.coins.toLocaleString("es-CO")} C
            </Text>
          </View>
        </View>

        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              {
                width: `${loading ? 0 : percentage}%`,
                backgroundColor: color.ice,
              },
            ]}
          />
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.micro}>
            {claimed} RECLAMADAS
          </Text>

          <Text style={styles.available}>
            {available} DISPONIBLES
          </Text>
        </View>
      </View>

      {error && (
        <Text
          accessibilityRole="alert"
          style={styles.error}
        >
          {error}
        </Text>
      )}

      {loading ? (
        <Text style={styles.description}>
          Recuperando registro de operaciones...
        </Text>
      ) : (
        missions.map((mission, index) => (
          <View
            key={mission.id}
            style={[
              styles.card,
              {
                borderColor: mission.claimed
                  ? "#75DFB544"
                  : `${mission.tone}44`,
              },
            ]}
          >
            {/* Identificación */}

            <View style={styles.cardHeader}>
              <View
                style={[
                  styles.icon,
                  {
                    borderColor: `${mission.tone}44`,
                    backgroundColor: `${mission.tone}12`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.symbol,
                    { color: mission.tone },
                  ]}
                >
                  {mission.claimed
                    ? "✓"
                    : mission.symbol}
                </Text>
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>
                  {mission.name}
                </Text>

                <Text style={styles.description}>
                  {mission.description}
                </Text>
              </View>

              <Text style={styles.micro}>
                {String(index + 1).padStart(2, "0")}
              </Text>
            </View>

            {/* Progreso */}

            <View style={styles.summaryRow}>
              <Text style={styles.micro}>
                PROGRESO
              </Text>

              <Text
                style={[
                  styles.progressValue,
                  { color: mission.tone },
                ]}
              >
                {mission.current.toLocaleString("es-CO")}
                {" / "}
                {mission.target.toLocaleString("es-CO")}
              </Text>
            </View>

            <View
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel={mission.name}
              accessibilityValue={{
                min: 0,
                max: mission.target,
                now: mission.current,
              }}
              style={styles.track}
            >
              <View
                style={[
                  styles.fill,
                  {
                    width: `${mission.percentage}%`,
                    backgroundColor: mission.claimed
                      ? color.success
                      : mission.tone,
                  },
                ]}
              />
            </View>

            {/* Recompensa */}

            <View style={styles.rewardRow}>
              <View>
                <Text style={styles.micro}>
                  RECOMPENSA
                </Text>

                <Text style={styles.reward}>
                  +{mission.reward} C
                </Text>
              </View>

              {mission.claimable ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    `Reclamar recompensa de ${mission.name}`
                  }
                  disabled={busy}
                  onPress={() => {
                    void claim(mission.id);
                  }}
                  style={({ pressed }) => [
                    styles.claimButton,
                    busy && styles.disabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.claimText}>
                    RECLAMAR
                  </Text>
                </Pressable>
              ) : (
                <Text
                  style={[
                    styles.status,
                    mission.claimed && {
                      color: color.success,
                    },
                  ]}
                >
                  {mission.claimed
                    ? "✓ RECLAMADA"
                    : "EN PROGRESO"}
                </Text>
              )}
            </View>
          </View>
        ))
      )}

      <Text style={styles.footer}>
        REGISTRO LOCAL / RECOMPENSAS PERMANENTES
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

  summary: {
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: "#537DFF44",
    borderRadius: 18,
    backgroundColor: "#0A1222",
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  summaryItem: {
    flex: 1,
    gap: 8,
  },

  summaryValue: {
    fontFamily: font.bold,
    fontSize: 34,
    color: color.ice,
  },

  total: {
    fontSize: 20,
    color: color.muted,
  },

  wallet: {
    alignItems: "flex-end",
    gap: 8,
  },

  coins: {
    fontFamily: font.monoMedium,
    fontSize: 18,
    color: "#F2C879",
  },

  micro: {
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.5,
    color: color.muted,
  },

  available: {
    fontFamily: font.monoMedium,
    fontSize: 9,
    color: color.success,
  },

  track: {
    height: 5,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: color.line,
  },

  fill: {
    height: "100%",
    borderRadius: 8,
  },

  card: {
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: color.panel,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  icon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  symbol: {
    fontSize: 27,
  },

  cardInfo: {
    flex: 1,
    gap: 5,
  },

  cardTitle: {
    fontFamily: font.semibold,
    fontSize: 17,
    color: color.text,
  },

  description: {
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
    color: color.muted,
  },

  progressValue: {
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  reward: {
    marginTop: 5,
    fontFamily: font.monoMedium,
    fontSize: 17,
    color: "#F2C879",
  },

  claimButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#537DFF",
    backgroundColor: "#193B65",
    alignItems: "center",
    justifyContent: "center",
  },

  claimText: {
    fontFamily: font.monoMedium,
    fontSize: 11,
    color: color.text,
  },

  status: {
    fontFamily: font.monoMedium,
    fontSize: 10,
    color: color.muted,
  },

  pressed: {
    opacity: 0.7,
  },

  disabled: {
    opacity: 0.5,
  },

  error: {
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 13,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FF667A12",
  },

  footer: {
    textAlign: "center",
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    paddingVertical: 12,
  },
});