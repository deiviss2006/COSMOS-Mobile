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

import { usePlayerProgress } from "./usePlayerProgress";
import { getShipSkin } from "./progression";
import { ShipPreview } from "./ShipPreview";

type MenuOption = {
  number: string;
  title: string;
  description: string;
  symbol: string;
  available: boolean;
  tone: string;
};

const options: MenuOption[] = [
  {
    number: "01",
    title: "Hangar",
    description: "Compra y personaliza tus naves.",
    symbol: "◇",
    available: true,
    tone: "#81DFFF",
  },
  {
    number: "02",
    title: "Armamento",
    description: "Mejora tu potencia de combate.",
    symbol: "ϟ",
    available: true,
    tone: "#AE85FF",
  },
  {
    number: "03",
    title: "Misiones",
    description: "Completa desafíos y consigue recompensas.",
    symbol: "⌖",
    available: true,
    tone: "#FFB45E",
  },
  {
    number: "04",
    title: "Récords",
    description: "Consulta tus estadísticas de combate.",
    symbol: "◎",
    available: true,
    tone: "#75DFB5",
  },
];

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));

  const minutes = Math.floor(value / 60);

  const remaining = value % 60;

  return (
    String(minutes).padStart(2, "0") + ":" + String(remaining).padStart(2, "0")
  );
}

function Stat({
  label,
  value,
  tone = color.text,
}: {
  label: string;
  value: string | number;
  tone?: string;
}) {
  return (
    <View style={local.stat}>
      <Text style={[local.statValue, { color: tone }]}>{value}</Text>

      <Text style={local.statLabel}>{label}</Text>
    </View>
  );
}

export default function OdysseyHome() {
  const router = useRouter();

  const { width } = useWindowDimensions();

  const { progress, loading, error } = usePlayerProgress();

  const ship = getShipSkin(progress.equippedShip);

  const previewSize = Math.max(120, Math.min(width - 90, 230));

  function openOption(option: MenuOption) {
    if (!option.available) return;

    switch (option.number) {
      case "01":
        router.push("/odyssey/hangar");
        break;

      case "02":
        router.push("/odyssey/armory");
        break;

      case "03":
        router.push("/odyssey/missions");
        break;

      case "04":
        router.push("/odyssey/records");
        break;
    }
  }

  return (
    <FeaturePage
      code="COSMOS / GAMING DIVISION"
      title="Odyssey"
      intro="Sobrevive. Combate. Evoluciona."
    >
      {/* Identificación del jugador */}

      <View style={local.profile}>
        <View style={local.profileInfo}>
          <View style={local.avatar}>
            <Text style={local.avatarSymbol}>◇</Text>
          </View>

          <View>
            <Text style={local.micro}>IDENTIFICACIÓN</Text>

            <Text style={local.pilot}>Piloto espacial</Text>
          </View>
        </View>

        <View style={local.wallet}>
          <View style={local.coin}>
            <Text style={local.coinSymbol}>C</Text>
          </View>

          <Text style={local.balance}>
            {loading ? "—" : progress.coins.toLocaleString("es-CO")}
          </Text>
        </View>
      </View>

      {error && (
        <View style={local.errorBox}>
          <Text style={local.errorText}>{error}</Text>
        </View>
      )}

      {/* Operación principal */}

      <View
        style={[
          local.hero,
          {
            borderColor: `${ship.glow}44`,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            local.orbitOuter,
            {
              borderColor: `${ship.glow}15`,
            },
          ]}
        />

        <View
          pointerEvents="none"
          style={[
            local.orbitInner,
            {
              borderColor: `${ship.glow}22`,
            },
          ]}
        />

        <View style={local.heroHeader}>
          <Text style={local.micro}>OPERACIÓN / 001</Text>

          <View style={local.onlineContainer}>
            <View style={local.statusDot} />

            <Text style={local.online}>DISPONIBLE</Text>
          </View>
        </View>

        {/* Nave equipada */}

        <View style={local.shipArea}>
          <ShipPreview ship={ship} size={previewSize} />

          <Text style={[local.shipCode, { color: ship.glow }]}>
            {ship.name}
          </Text>

          <Text style={local.micro}>NAVE EQUIPADA</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cambiar nave equipada"
            onPress={() => router.push("/odyssey/hangar")}
            style={({ pressed }) => [
              local.changeShip,
              {
                borderColor: `${ship.glow}44`,
              },
              pressed && local.pressed,
            ]}
          >
            <Text style={[local.changeShipText, { color: ship.glow }]}>
              CAMBIAR NAVE ↗
            </Text>
          </Pressable>
        </View>

        <View style={local.separator} />

        {/* Información de la misión */}

        <View style={local.heroContent}>
          <View style={local.modeRow}>
            <View style={local.modeDot} />

            <Text style={local.micro}>SUPERVIVENCIA ILIMITADA</Text>
          </View>

          <Text style={local.heroTitle}>Frontera hostil.</Text>

          <Text style={local.description}>
            Enfréntate a flotas enemigas, atraviesa cinturones de asteroides,
            mejora tu armamento y sobrevive el mayor tiempo posible.
          </Text>

          <View style={local.missionTags}>
            <View style={local.tag}>
              <Text style={local.tagText}>COMBATE</Text>
            </View>

            <View style={local.tag}>
              <Text style={local.tagText}>OLEADAS</Text>
            </View>

            <View style={local.tag}>
              <Text style={local.tagText}>RECOMPENSAS</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Iniciar misión"
            disabled={loading}
            onPress={() => router.push("/odyssey/battle")}
            style={({ pressed }) => [
              local.playButton,
              loading && local.disabled,
              pressed && local.pressed,
            ]}
          >
            <View>
              <Text style={local.playTitle}>
                {loading ? "Preparando sistemas..." : "Iniciar misión"}
              </Text>

              <Text style={local.playSubtitle}>ENTRAR EN COMBATE</Text>
            </View>

            <Text style={local.playIcon}>▶</Text>
          </Pressable>
        </View>
      </View>

      {/* Estadísticas personales */}

      <View style={local.sectionHeader}>
        <Text style={local.sectionTitle}>Registro de combate</Text>

        <Text style={local.micro}>TELEMETRÍA</Text>
      </View>

      <View style={local.statsPanel}>
        <View style={local.statsRow}>
          <Stat
            label="MEJOR PUNTUACIÓN"
            value={loading ? "—" : progress.bestScore.toLocaleString("es-CO")}
            tone={color.ice}
          />

          <View style={local.verticalDivider} />

          <Stat
            label="MEJOR OLEADA"
            value={loading ? "—" : String(progress.bestWave).padStart(2, "0")}
            tone="#AE85FF"
          />
        </View>

        <View style={local.separator} />

        <View style={local.statsRow}>
          <Stat
            label="SUPERVIVENCIA"
            value={loading ? "—" : formatTime(progress.bestSurvival)}
          />

          <View style={local.verticalDivider} />

          <Stat
            label="ENEMIGOS ELIMINADOS"
            value={loading ? "—" : progress.totalKills.toLocaleString("es-CO")}
            tone="#FF667A"
          />
        </View>

        <View style={local.separator} />

        <View style={local.statsRow}>
          <Stat label="PARTIDAS" value={loading ? "—" : progress.totalGames} />

          <View style={local.verticalDivider} />

          <Stat
            label="MONEDAS OBTENIDAS"
            value={
              loading ? "—" : progress.lifetimeCoins.toLocaleString("es-CO")
            }
            tone="#F2C879"
          />
        </View>
      </View>

      {/* Centro de operaciones */}

      <View style={local.sectionHeader}>
        <Text style={local.sectionTitle}>Centro de operaciones</Text>

        <Text style={local.micro}>ODYSSEY / 02</Text>
      </View>

      <View style={local.grid}>
        {options.map((option) => (
          <Pressable
            key={option.number}
            accessibilityRole="button"
            accessibilityLabel={option.title}
            accessibilityState={{
              disabled: !option.available,
            }}
            disabled={!option.available}
            onPress={() => openOption(option)}
            style={({ pressed }) => [
              local.menuCard,
              option.available && {
                borderColor: `${option.tone}66`,
                backgroundColor: `${option.tone}08`,
              },
              pressed && local.pressed,
            ]}
          >
            <View style={local.menuHeader}>
              <View
                style={[
                  local.menuIcon,
                  {
                    borderColor: `${option.tone}33`,
                    backgroundColor: `${option.tone}12`,
                  },
                ]}
              >
                <Text style={[local.menuSymbol, { color: option.tone }]}>
                  {option.symbol}
                </Text>
              </View>

              <Text style={local.micro}>{option.number}</Text>
            </View>

            <Text style={local.menuTitle}>{option.title}</Text>

            <Text style={local.description}>{option.description}</Text>

            <View style={local.menuFooter}>
              <Text
                style={[
                  local.pending,
                  option.available && {
                    color: option.tone,
                  },
                ]}
              >
                {option.available ? "ACCEDER" : "PRÓXIMAMENTE"}
              </Text>

              {option.available && (
                <Text style={[local.menuArrow, { color: option.tone }]}>↗</Text>
              )}
            </View>
          </Pressable>
        ))}
      </View>

      {/* Estado de los sistemas */}

      <View style={local.footer}>
        <View style={local.statusDot} />

        <Text style={local.micro}>SISTEMAS OPERATIVOS / MODO LOCAL</Text>
      </View>
    </FeaturePage>
  );
}

const local = StyleSheet.create({
  micro: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  profile: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  profileInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#537DFF15",
    borderWidth: 1,
    borderColor: "#537DFF44",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarSymbol: {
    color: color.ice,
    fontSize: 26,
  },

  pilot: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 16,
    marginTop: 4,
  },

  wallet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F2C87944",
    backgroundColor: "#F2C8790D",
  },

  coin: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#F2C879",
    alignItems: "center",
    justifyContent: "center",
  },

  coinSymbol: {
    color: "#F2C879",
    fontFamily: font.bold,
    fontSize: 12,
  },

  balance: {
    color: "#F2C879",
    fontFamily: font.monoMedium,
    fontSize: 18,
  },

  errorBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF667A44",
    backgroundColor: "#FF667A12",
  },

  errorText: {
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 12,
  },

  hero: {
    borderWidth: 1,
    borderRadius: 22,
    backgroundColor: "#080F20",
    overflow: "hidden",
    padding: 18,
    position: "relative",
    gap: 16,
  },

  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  onlineContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  online: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
  },

  orbitOuter: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    alignSelf: "center",
    top: -30,
  },

  orbitInner: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    alignSelf: "center",
    top: 15,
  },

  shipArea: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  shipCode: {
    fontFamily: font.bold,
    fontSize: 25,
    letterSpacing: 2,
  },

  changeShip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 4,
  },

  changeShipText: {
    fontFamily: font.monoMedium,
    fontSize: 10,
    letterSpacing: 0.6,
  },

  separator: {
    height: 1,
    backgroundColor: color.line,
  },

  heroContent: {
    gap: 12,
  },

  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  modeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF667A",
  },

  heroTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 32,
    letterSpacing: -1,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
  },

  missionTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },

  tag: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#537DFF33",
    backgroundColor: "#537DFF0D",
  },

  tagText: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.4,
  },

  playButton: {
    minHeight: 68,
    borderRadius: 12,
    backgroundColor: "#193B65",
    borderWidth: 1,
    borderColor: "#537DFF",
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    gap: 10,
  },

  playTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 18,
  },

  playSubtitle: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 4,
  },

  playIcon: {
    color: color.ice,
    fontSize: 24,
  },

  pressed: {
    opacity: 0.75,
  },

  disabled: {
    opacity: 0.5,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  sectionTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 18,
  },

  statsPanel: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 16,
    backgroundColor: "#0A1222",
    padding: 16,
    gap: 14,
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 14,
  },

  stat: {
    flex: 1,
    gap: 6,
    justifyContent: "center",
  },

  statValue: {
    fontFamily: font.bold,
    fontSize: 25,
    letterSpacing: -0.5,
  },

  statLabel: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.4,
  },

  verticalDivider: {
    width: 1,
    backgroundColor: color.line,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  menuCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 168,
    padding: 14,
    gap: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  menuSymbol: {
    fontSize: 27,
  },

  menuTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 17,
  },

  menuFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: 6,
  },

  pending: {
    color: color.muted,
    fontFamily: font.monoMedium,
    fontSize: 8,
    letterSpacing: 0.5,
  },

  menuArrow: {
    fontSize: 16,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.success,
  },
});
