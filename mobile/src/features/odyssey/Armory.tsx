
import { useState } from "react";
import { useRouter } from "expo-router";



import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { color, font } from "../../design/theme";
import { FeaturePage } from "../../ui/FeaturePage";

import { usePlayerProgress } from "./usePlayerProgress";

import {
  UPGRADES,
  MAX_UPGRADE_LEVEL,
  getUpgradePrice,
  getUpgradeStats,
  type UpgradeId,
  type UpgradeDefinition,
} from "./upgrades";

/* =========================================
   COMPONENTES
========================================= */

function formatNumber(value: number) {
  return value.toLocaleString("es-CO");
}

function LevelBar({
  level,
  tone,
}: {
  level: number;
  tone: string;
}) {
  return (
    <View style={local.levelBar}>
      {Array.from(
        { length: MAX_UPGRADE_LEVEL },
        (_, index) => (
          <View
            key={index}
            style={[
              local.levelSegment,
              index < level && {
                backgroundColor: tone,
              },
            ]}
          />
        ),
      )}
    </View>
  );
}

function SystemStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <View style={local.systemStat}>
      <Text
        style={[
          local.systemValue,
          { color: tone },
        ]}
      >
        {value}
      </Text>

      <Text style={local.micro}>
        {label}
      </Text>
    </View>
  );
}

type UpgradeCardProps = {
  upgrade: UpgradeDefinition;
  level: number;
  balance: number;
  disabled: boolean;
  purchasing: boolean;
  onPurchase: () => void;
};

function UpgradeCard({
  upgrade,
  level,
  balance,
  disabled,
  purchasing,
  onPurchase,
}: UpgradeCardProps) {
  const price = getUpgradePrice(level);

  const completed =
    level >= MAX_UPGRADE_LEVEL;

  const affordable =
    price !== null && balance >= price;

  const unavailable =
    disabled || completed || !affordable;

  return (
    <View
      style={[
        local.upgradeCard,
        {
          borderColor: `${upgrade.tone}33`,
        },
      ]}
    >
      {/* Identificación del sistema */}

      <View style={local.cardHeader}>
        <View
          style={[
            local.upgradeIcon,
            {
              backgroundColor: `${upgrade.tone}12`,
              borderColor: `${upgrade.tone}44`,
            },
          ]}
        >
          <Text
            style={[
              local.upgradeSymbol,
              { color: upgrade.tone },
            ]}
          >
            {upgrade.symbol}
          </Text>
        </View>

        <View style={local.cardHeading}>
          <Text style={local.upgradeTitle}>
            {upgrade.name}
          </Text>

          <Text style={local.description}>
            {upgrade.description}
          </Text>
        </View>
      </View>

      {/* Beneficio permanente */}

      <View
        style={[
          local.benefitBox,
          {
            backgroundColor: `${upgrade.tone}09`,
          },
        ]}
      >
        <View
          style={[
            local.benefitDot,
            { backgroundColor: upgrade.tone },
          ]}
        />

        <Text
          style={[
            local.benefitText,
            { color: upgrade.tone },
          ]}
        >
          {upgrade.benefit}
        </Text>
      </View>

      {/* Nivel actual */}

      <View style={local.levelHeader}>
        <Text style={local.micro}>
          NIVEL {level} / {MAX_UPGRADE_LEVEL}
        </Text>

        <Text
          style={[
            local.levelStatus,
            {
              color: completed
                ? color.success
                : upgrade.tone,
            },
          ]}
        >
          {completed
            ? "OPTIMIZADO"
            : `${level * 20}%`}
        </Text>
      </View>

      <LevelBar
        level={level}
        tone={upgrade.tone}
      />

      {/* Compra */}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          `Mejorar ${upgrade.name}`
        }
        accessibilityState={{
          disabled: unavailable,
          busy: purchasing,
        }}
        disabled={unavailable}
        onPress={onPurchase}
        style={({ pressed }) => [
          local.purchaseButton,
          {
            borderColor: `${upgrade.tone}66`,
            backgroundColor: `${upgrade.tone}12`,
          },
          unavailable && local.disabled,
          pressed && local.pressed,
        ]}
      >
        <Text
          style={[
            local.purchaseText,
            {
              color: completed
                ? color.success
                : upgrade.tone,
            },
          ]}
        >
          {completed
            ? "Nivel máximo"
            : purchasing
              ? "Mejorando..."
              : !affordable
                ? "Monedas insuficientes"
                : "Mejorar sistema"}
        </Text>

        {price !== null && (
          <View style={local.priceRow}>
            <View style={local.smallCoin}>
              <Text style={local.smallCoinText}>
                C
              </Text>
            </View>

            <Text style={local.price}>
              {formatNumber(price)}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

/* =========================================
   PANTALLA PRINCIPAL
========================================= */

export default function Armory() {
  const router = useRouter();

  const {
    progress,
    loading,
    busy,
    error,
    improve,
  } = usePlayerProgress();

  const [purchasing, setPurchasing] =
    useState<UpgradeId | null>(null);

  const [feedback, setFeedback] =
    useState<string | null>(null);

  const stats = getUpgradeStats(
    progress.upgrades,
  );

  const totalLevels = Object.values(
    progress.upgrades,
  ).reduce(
    (total, level) => total + level,
    0,
  );

  const maxLevels =
    UPGRADES.length * MAX_UPGRADE_LEVEL;

  const completion =
    Math.round(
      (totalLevels / maxLevels) * 100,
    );

  async function handlePurchase(
    upgrade: UpgradeDefinition,
  ) {
    if (busy || loading || purchasing) {
      return;
    }

    setFeedback(null);
    setPurchasing(upgrade.id);

    try {
      const success = await improve(
        upgrade.id,
      );

      if (success) {
        setFeedback(
          `${upgrade.name}: mejora adquirida.`,
        );
      }
    } finally {
      setPurchasing(null);
    }
  }

  return (
    <FeaturePage
      code="COSMOS / ODYSSEY / ARMORY"
      title="Armamento"
      intro="Optimiza tus sistemas. Domina el combate."
    >
      {/* Navegación y saldo */}

      <View style={local.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver a Odyssey"
          onPress={() => router.back()}
          style={({ pressed }) => [
            local.backButton,
            pressed && local.pressed,
          ]}
        >
          <Text style={local.backText}>
            ← ODYSSEY
          </Text>
        </Pressable>

        <View style={local.wallet}>
          <View style={local.coin}>
            <Text style={local.coinText}>
              C
            </Text>
          </View>

          <View>
            <Text style={local.micro}>
              CRÉDITOS
            </Text>

            <Text style={local.balance}>
              {loading
                ? "—"
                : formatNumber(progress.coins)}
            </Text>
          </View>
        </View>
      </View>

      {/* Estado general de la nave */}

      <View style={local.overview}>
        <View style={local.overviewHeader}>
          <Text style={local.micro}>
            INGENIERÍA / 001
          </Text>

          <Text style={local.online}>
            ● SISTEMA LOCAL
          </Text>
        </View>

        <Text style={local.overviewTitle}>
          Potencial de combate
        </Text>

        <Text style={local.description}>
          Las mejoras adquiridas se conservan
          permanentemente y se aplican a todas
          tus naves.
        </Text>

        <View style={local.completionHeader}>
          <Text style={local.micro}>
            OPTIMIZACIÓN GENERAL
          </Text>

          <Text style={local.completionValue}>
            {completion}%
          </Text>
        </View>

        <View style={local.progressTrack}>
          <View
            style={[
              local.progressFill,
              {
                width: `${completion}%`,
              },
            ]}
          />
        </View>

        <Text style={local.micro}>
          {totalLevels} DE {maxLevels} NIVELES
          DESBLOQUEADOS
        </Text>

        <View style={local.separator} />

        {/* Estadísticas */}

        <View style={local.statsRow}>
          <SystemStat
            label="DAÑO"
            value={
              `+${Math.round(
                (stats.damageMultiplier - 1) * 100,
              )}%`
            }
            tone="#FF667A"
          />

          <SystemStat
            label="CADENCIA"
            value={
              `+${Math.round(
                (stats.fireRateMultiplier - 1) * 100,
              )}%`
            }
            tone="#81DFFF"
          />
        </View>

        <View style={local.statsRow}>
          <SystemStat
            label="ESCUDO"
            value={String(stats.maxShield)}
            tone="#AE85FF"
          />

          <SystemStat
            label="INTEGRIDAD"
            value={String(stats.maxIntegrity)}
            tone="#75DFB5"
          />
        </View>

        <View style={local.statsRow}>
          <SystemStat
            label="RECOLECCIÓN"
            value={
              `+${Math.round(
                (stats.collectionMultiplier - 1) * 100,
              )}%`
            }
            tone="#F2C879"
          />

          <SystemStat
            label="SISTEMAS"
            value="05"
            tone={color.text}
          />
        </View>
      </View>

      {/* Confirmaciones */}

      {error && (
        <View style={local.errorBox}>
          <Text
            accessibilityLiveRegion="polite"
            style={local.errorText}
          >
            {error}
          </Text>
        </View>
      )}

      {feedback && !error && (
        <View style={local.successBox}>
          <Text
            accessibilityLiveRegion="polite"
            style={local.successText}
          >
            ✓ {feedback}
          </Text>
        </View>
      )}

      {/* Catálogo */}

      <View style={local.sectionHeader}>
        <Text style={local.sectionTitle}>
          Sistemas de mejora
        </Text>

        <Text style={local.micro}>
          05 MÓDULOS
        </Text>
      </View>

      <View style={local.upgradeList}>
        {UPGRADES.map(upgrade => (
          <UpgradeCard
            key={upgrade.id}
            upgrade={upgrade}
            level={
              progress.upgrades[upgrade.id]
            }
            balance={progress.coins}
            disabled={loading || busy}
            purchasing={
              purchasing === upgrade.id
            }
            onPurchase={() => {
              void handlePurchase(upgrade);
            }}
          />
        ))}
      </View>

      {/* Información adicional */}

      <View style={local.notice}>
        <Text style={local.noticeTitle}>
          ◇ TECNOLOGÍA PERMANENTE
        </Text>

        <Text style={local.description}>
          Tus mejoras se guardan localmente.
          Los niveles temporales de láser
          obtenidos durante una partida son
          independientes de estos sistemas.
        </Text>
      </View>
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
    letterSpacing: 0.8,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  backButton: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 10,
  },

  backText: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  wallet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F2C8790D",
    borderColor: "#F2C87944",
    borderWidth: 1,
    borderRadius: 12,
  },

  coin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#F2C879",
    alignItems: "center",
    justifyContent: "center",
  },

  coinText: {
    color: "#F2C879",
    fontFamily: font.bold,
    fontSize: 16,
  },

  balance: {
    color: "#F2C879",
    fontFamily: font.bold,
    fontSize: 23,
  },

  overview: {
    backgroundColor: "#0A1222",
    borderWidth: 1,
    borderColor: "#537DFF44",
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },

  overviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  online: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
  },

  overviewTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 27,
    letterSpacing: -0.8,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 20,
  },

  completionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  completionValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 20,
  },

  progressTrack: {
    height: 7,
    backgroundColor: color.line,
    borderRadius: 4,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: color.ice,
    borderRadius: 4,
  },

  separator: {
    height: 1,
    backgroundColor: color.line,
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
  },

  systemStat: {
    flex: 1,
    backgroundColor: "#101A2C",
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 10,
    padding: 12,
    gap: 5,
  },

  systemValue: {
    fontFamily: font.bold,
    fontSize: 24,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  sectionTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 19,
  },

  upgradeList: {
    gap: 14,
  },

  upgradeCard: {
    backgroundColor: "#0A1222",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  upgradeIcon: {
    width: 54,
    height: 54,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  upgradeSymbol: {
    fontSize: 30,
  },

  cardHeading: {
    flex: 1,
    gap: 5,
  },

  upgradeTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 17,
  },

  benefitBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 7,
    gap: 8,
  },

  benefitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  benefitText: {
    flex: 1,
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  levelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  levelStatus: {
    fontFamily: font.monoMedium,
    fontSize: 10,
  },

  levelBar: {
    flexDirection: "row",
    gap: 5,
  },

  levelSegment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.line,
  },

  purchaseButton: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },

  purchaseText: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: 14,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  smallCoin: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#F2C879",
    alignItems: "center",
    justifyContent: "center",
  },

  smallCoinText: {
    color: "#F2C879",
    fontFamily: font.bold,
    fontSize: 10,
  },

  price: {
    color: "#F2C879",
    fontFamily: font.monoMedium,
    fontSize: 14,
  },

  pressed: {
    opacity: 0.7,
  },

  disabled: {
    opacity: 0.45,
  },

  errorBox: {
    backgroundColor: "#FF667A12",
    borderColor: "#FF667A44",
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
  },

  errorText: {
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 13,
  },

  successBox: {
    backgroundColor: "#75DFB512",
    borderColor: "#75DFB544",
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
  },

  successText: {
    color: color.success,
    fontFamily: font.regular,
    fontSize: 13,
  },

  notice: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
    gap: 8,
  },

  noticeTitle: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 11,
    letterSpacing: 0.5,
  },
});
