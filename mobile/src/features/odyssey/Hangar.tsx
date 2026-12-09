import { useState } from "react";

import { useRouter } from "expo-router";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { color, font } from "../../design/theme";

import { FeaturePage } from "../../ui/FeaturePage";

import { SHIP_SKINS, getShipSkin, type ShipId } from "./progression";

import { usePlayerProgress } from "./usePlayerProgress";

import { ShipPreview } from "./ShipPreview";

export default function Hangar() {
  const router = useRouter();

  const { width } = useWindowDimensions();

  const { progress, loading, busy, error, buy, equip } = usePlayerProgress();

  const [selectedId, setSelectedId] = useState<ShipId>("cosmos");

  const ship = getShipSkin(selectedId);

  const owned = progress.ownedShips.includes(ship.id);

  const equipped = progress.equippedShip === ship.id;

  const affordable = progress.coins >= ship.price;

  const disabled = loading || busy || equipped || (!owned && !affordable);

  const previewSize = Math.min(width - 80, 290);

  const actionLabel = loading
    ? "Cargando..."
    : busy
      ? "Procesando..."
      : equipped
        ? "Nave equipada"
        : owned
          ? "Equipar nave"
          : affordable
            ? `Comprar por ${ship.price} monedas`
            : "Monedas insuficientes";

  async function handleAction() {
    if (disabled) return;

    if (owned) {
      await equip(ship.id);
    } else {
      await buy(ship.id);
    }
  }

  return (
    <FeaturePage
      code="COSMOS / ODYSSEY / HANGAR"
      title="Hangar"
      intro="Personaliza tu nave. Construye tu propia leyenda."
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={local.back}
      >
        <Text style={local.backText}>← VOLVER A ODYSSEY</Text>
      </Pressable>

      {/* Saldo disponible */}

      <View style={local.wallet}>
        <View>
          <Text style={local.micro}>CRÉDITOS DISPONIBLES</Text>

          <Text style={local.balance}>
            {loading ? "—" : progress.coins.toLocaleString()}
          </Text>
        </View>

        <View style={local.coin}>
          <Text style={local.coinSymbol}>◈</Text>
        </View>
      </View>

      {/* Nave seleccionada */}

      <View style={[local.previewCard, { borderColor: `${ship.glow}55` }]}>
        <View style={local.previewHeader}>
          <Text style={local.micro}>VISTA TÁCTICA</Text>

          <Text
            style={[
              local.status,
              { color: owned ? color.success : color.muted },
            ]}
          >
            {owned ? "● OPERATIVA" : "○ BLOQUEADA"}
          </Text>
        </View>

        <View style={local.preview}>
          <ShipPreview ship={ship} size={previewSize} />
        </View>

        <Text style={[local.shipName, { color: ship.glow }]}>{ship.name}</Text>

        <Text style={local.description}>{ship.description}</Text>

        <View style={local.separator} />

        <View style={local.infoRow}>
          <Text style={local.micro}>CLASIFICACIÓN</Text>

          <Text style={local.infoValue}>
            {ship.price === 0
              ? "ESTÁNDAR"
              : ship.price >= 1500
                ? "ÉLITE"
                : "ESPECIAL"}
          </Text>
        </View>

        <View style={local.infoRow}>
          <Text style={local.micro}>PRECIO</Text>

          <Text style={local.price}>
            {owned ? "ADQUIRIDA" : `${ship.price.toLocaleString()} ◈`}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={handleAction}
          style={({ pressed }) => [
            local.action,
            {
              borderColor: equipped ? color.success : ship.glow,
              backgroundColor: `${ship.glow}15`,
            },
            disabled && !equipped && local.disabled,
            pressed && local.pressed,
          ]}
        >
          <Text
            style={[
              local.actionText,
              {
                color: equipped ? color.success : ship.glow,
              },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>

        {error && <Text style={local.error}>{error}</Text>}
      </View>

      {/* Colección */}

      <View style={local.sectionHeader}>
        <Text style={local.sectionTitle}>Colección</Text>

        <Text style={local.micro}>
          {progress.ownedShips.length} / {SHIP_SKINS.length}
        </Text>
      </View>

      <View style={local.collection}>
        {SHIP_SKINS.map((item) => {
          const active = item.id === selectedId;

          const unlocked = progress.ownedShips.includes(item.id);

          const inUse = progress.equippedShip === item.id;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Seleccionar ${item.name}`}
              accessibilityState={{ selected: active }}
              onPress={() => setSelectedId(item.id)}
              style={[
                local.shipCard,
                active && {
                  borderColor: item.glow,
                  backgroundColor: `${item.glow}12`,
                },
              ]}
            >
              <View style={local.thumbnail}>
                <ShipPreview ship={item} size={110} />
              </View>

              <Text style={[local.cardName, { color: item.glow }]}>
                {item.name}
              </Text>

              <Text
                style={[
                  local.cardStatus,
                  inUse && {
                    color: color.success,
                  },
                ]}
              >
                {inUse
                  ? "EQUIPADA"
                  : unlocked
                    ? "DISPONIBLE"
                    : `${item.price} ◈`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={local.notice}>
        <Text style={local.noticeTitle}>INFORMACIÓN DEL HANGAR</Text>

        <Text style={local.description}>
          Las skins modifican la apariencia de tu nave. Las mejoras de combate
          se administrarán desde el sistema de armamento.
        </Text>
      </View>
    </FeaturePage>
  );
}

const local = StyleSheet.create({
  back: {
    alignSelf: "flex-start",
    paddingVertical: 10,
  },

  backText: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
  },

  wallet: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F2C87944",
    backgroundColor: "#F2C87909",
  },

  micro: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 0.7,
  },

  balance: {
    color: "#F2C879",
    fontFamily: font.bold,
    fontSize: 34,
    marginTop: 4,
  },

  coin: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#F2C87966",
    backgroundColor: "#F2C87915",
    justifyContent: "center",
    alignItems: "center",
  },

  coinSymbol: {
    color: "#F2C879",
    fontSize: 28,
  },

  previewCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: "#0A1222",
    gap: 12,
  },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  status: {
    fontFamily: font.mono,
    fontSize: 9,
  },

  preview: {
    alignItems: "center",
    justifyContent: "center",
  },

  shipName: {
    fontFamily: font.bold,
    fontSize: 32,
    letterSpacing: -1,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 21,
  },

  separator: {
    height: 1,
    backgroundColor: color.line,
    marginVertical: 4,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 11,
  },

  price: {
    color: "#F2C879",
    fontFamily: font.monoMedium,
    fontSize: 13,
  },

  action: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    paddingHorizontal: 10,
  },

  actionText: {
    fontFamily: font.semibold,
    fontSize: 14,
    textAlign: "center",
  },

  disabled: {
    opacity: 0.4,
  },

  pressed: {
    opacity: 0.7,
  },

  error: {
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 13,
    textAlign: "center",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 23,
  },

  collection: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },

  shipCard: {
    width: "48%",
    padding: 12,
    backgroundColor: color.panel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.line,
    gap: 8,
    alignItems: "center",
  },

  thumbnail: {
    alignItems: "center",
    justifyContent: "center",
  },

  cardName: {
    fontFamily: font.bold,
    fontSize: 15,
  },

  cardStatus: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 10,
  },

  notice: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#101A2C",
    borderWidth: 1,
    borderColor: color.line,
    gap: 8,
  },

  noticeTitle: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
  },
});
