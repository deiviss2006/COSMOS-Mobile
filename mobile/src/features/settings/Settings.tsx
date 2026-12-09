import type { ReactNode } from "react";

import { useRouter } from "expo-router";

import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { color, font } from "../../design/theme";

import { FeaturePage } from "../../ui/FeaturePage";

import {
  useMotionPreference,
} from "../../ui/MotionPreference";

import {
  useAppPreferences,
  type GraphicsQuality,
} from "../../ui/AppPreferences";

const QUALITY_OPTIONS: {
  id: GraphicsQuality;
  name: string;
  description: string;
  symbol: string;
  tone: string;
}[] = [
  {
    id: "low",
    name: "Baja",
    description: "Priorizar autonomía y fluidez.",
    symbol: "01",
    tone: "#75DFB5",
  },
  {
    id: "medium",
    name: "Media",
    description: "Equilibrio visual y rendimiento.",
    symbol: "02",
    tone: "#81DFFF",
  },
  {
    id: "high",
    name: "Alta",
    description: "Experiencia visual completa.",
    symbol: "03",
    tone: "#AE85FF",
  },
];

function Section({
  title,
  code,
  children,
}: {
  title: string;
  code: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        <Text style={styles.code}>
          {code}
        </Text>
      </View>

      <View style={styles.panel}>
        {children}
      </View>
    </View>
  );
}

function SettingToggle({
  title,
  description,
  symbol,
  tone = color.ice,
  value,
  disabled = false,
  onChange,
}: {
  title: string;
  description: string;
  symbol: string;
  tone?: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.setting}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: `${tone}15`,
            borderColor: `${tone}33`,
          },
        ]}
      >
        <Text
          style={[
            styles.iconText,
            { color: tone },
          ]}
        >
          {symbol}
        </Text>
      </View>

      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>
          {title}
        </Text>

        <Text style={styles.description}>
          {description}
        </Text>
      </View>

      <Switch
        accessibilityLabel={title}
        accessibilityHint={description}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{
          false: color.line,
          true: color.orbit,
        }}
        thumbColor={
          value ? color.ice : color.text
        }
      />
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

export default function Settings() {
  const router = useRouter();

  const {
    preferences,
    isReady,
    error,
    updatePreference,
    resetPreferences,
  } = useAppPreferences();

  const motion = useMotionPreference();

  const reduced =
    motion.preference === "reduced";

  function confirmReset() {
    Alert.alert(
      "Restablecer preferencias",
      "Se recuperará la configuración original. Tu progreso de Odyssey no se eliminará.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Restablecer",
          style: "destructive",
          onPress: () => {
            void resetPreferences();
            void motion.setPreference("system");
          },
        },
      ],
    );
  }

  return (
    <FeaturePage
      code="COSMOS / SYSTEM CONTROL"
      title="Configuración"
      intro="Personaliza tu experiencia de expedición."
    >
      {/* Regresar */}

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/archive");
          }
        }}
        style={styles.back}
      >
        <Text style={styles.backArrow}>‹</Text>

        <Text style={styles.backText}>
          VOLVER AL ARCHIVO
        </Text>
      </Pressable>

      {/* Estado del sistema */}

      <View style={styles.systemCard}>
        <View style={styles.systemHeader}>
          <View style={styles.systemIcon}>
            <Text style={styles.systemSymbol}>
              ⌘
            </Text>
          </View>

          <View style={styles.systemContent}>
            <Text style={styles.code}>
              SISTEMA DE EXPEDICIÓN
            </Text>

            <Text style={styles.systemTitle}>
              COSMOS Mobile
            </Text>

            <Text style={styles.description}>
              Versión 0.1.0
            </Text>
          </View>

          <View style={styles.statusDot} />
        </View>

        <Divider />

        <View style={styles.systemFooter}>
          <Text style={styles.code}>
            ALMACENAMIENTO LOCAL
          </Text>

          <Text style={styles.status}>
            {error
              ? "ERROR"
              : isReady
                ? "OPERATIVO"
                : "CARGANDO"}
          </Text>
        </View>
      </View>

      {/* Calidad gráfica */}

      <Section
        title="Calidad gráfica"
        code="RENDER / 01"
      >
        {QUALITY_OPTIONS.map(option => {
          const selected =
            preferences.graphics === option.id;

          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{
                checked: selected,
                disabled: !isReady,
              }}
              disabled={!isReady}
              onPress={() => {
                void updatePreference(
                  "graphics",
                  option.id,
                );
              }}
              style={[
                styles.qualityOption,
                selected && {
                  borderColor: option.tone,
                  backgroundColor:
                    `${option.tone}10`,
                },
              ]}
            >
              <View
                style={[
                  styles.qualityIcon,
                  {
                    borderColor:
                      `${option.tone}44`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.qualitySymbol,
                    { color: option.tone },
                  ]}
                >
                  {option.symbol}
                </Text>
              </View>

              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>
                  {option.name}
                </Text>

                <Text style={styles.description}>
                  {option.description}
                </Text>
              </View>

              <View
                style={[
                  styles.radio,
                  selected && {
                    borderColor: option.tone,
                  },
                ]}
              >
                {selected && (
                  <View
                    style={[
                      styles.radioInner,
                      {
                        backgroundColor:
                          option.tone,
                      },
                    ]}
                  />
                )}
              </View>
            </Pressable>
          );
        })}

        <Text style={styles.note}>
          El perfil gráfico ajusta la geometría planetaria y los efectos decorativos de COSMOS.
        </Text>
      </Section>

      {/* Audio */}

      <Section
        title="Audio y vibración"
        code="SIGNAL / 02"
      >
        <SettingToggle
          title="Efectos de sonido"
          description="Impactos, recompensas y eventos de Odyssey."
          symbol="♪"
          value={preferences.sound}
          disabled={!isReady}
          onChange={value => {
            void updatePreference("sound", value);
          }}
        />

        <Divider />

        <SettingToggle
          title="Audio ambiental"
          description="Sonido continuo del motor de la nave."
          symbol="≈"
          tone="#AE85FF"
          value={preferences.ambient}
          disabled={!isReady}
          onChange={value => {
            void updatePreference("ambient", value);
          }}
        />

        <Divider />

        <SettingToggle
          title="Vibración"
          description="Respuesta táctil durante el combate."
          symbol="≋"
          tone="#F2C879"
          value={preferences.vibration}
          disabled={!isReady}
          onChange={value => {
            void updatePreference(
              "vibration",
              value,
            );
          }}
        />
      </Section>

      {/* Accesibilidad */}

      <Section
        title="Accesibilidad y efectos"
        code="MOTION / 03"
      >
        <SettingToggle
          title="Reducir movimiento"
          description={
            reduced
              ? "Movimiento decorativo reducido."
              : "Seguir la configuración del dispositivo."
          }
          symbol="◎"
          tone="#AE85FF"
          value={reduced}
          disabled={!motion.isReady}
          onChange={value => {
            void motion.setPreference(
              value ? "reduced" : "system",
            );
          }}
        />

        <Divider />

        <SettingToggle
          title="Partículas visuales"
          description="Preferencia para estrellas y efectos decorativos."
          symbol="✦"
          value={preferences.particles}
          disabled={!isReady}
          onChange={value => {
            void updatePreference(
              "particles",
              value,
            );
          }}
        />

        <Text style={styles.note}>
          Desactiva las partículas para reducir los efectos decorativos y las animaciones del fondo.
        </Text>
      </Section>

      {/* Almacenamiento */}

      <Section
        title="Almacenamiento local"
        code="DATA / 04"
      >
        <View style={styles.dataRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>
              Progreso de Odyssey
            </Text>

            <Text style={styles.description}>
              Monedas, naves, mejoras y récords.
            </Text>
          </View>

          <Text style={styles.status}>
            LOCAL
          </Text>
        </View>

        <Divider />

        <View style={styles.dataRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>
              Catálogo científico
            </Text>

            <Text style={styles.description}>
              Información y retratos incluidos.
            </Text>
          </View>

          <Text style={styles.status}>
            OFFLINE
          </Text>
        </View>

        <Divider />

        <View style={styles.dataRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>
              Preferencias
            </Text>

            <Text style={styles.description}>
              Guardado automático en el dispositivo.
            </Text>
          </View>

          <Text
            style={[
              styles.status,
              error && {
                color: color.danger,
              },
            ]}
          >
            {error
              ? "ERROR"
              : isReady
                ? "ACTIVO"
                : "..."}
          </Text>
        </View>
      </Section>

      {/* Restablecer */}

      <Pressable
        accessibilityRole="button"
        disabled={!isReady || !motion.isReady}
        onPress={confirmReset}
        style={({ pressed }) => [
          styles.resetButton,
          pressed && {
            opacity: 0.7,
          },
        ]}
      >
        <Text style={styles.resetIcon}>
          ↺
        </Text>

        <View style={styles.settingContent}>
          <Text style={styles.resetTitle}>
            Restablecer preferencias
          </Text>

          <Text style={styles.description}>
            No elimina tu progreso.
          </Text>
        </View>

        <Text style={styles.resetIcon}>
          ›
        </Text>
      </Pressable>

      {(error || motion.error) && (
        <View style={styles.errorPanel}>
          <Text
            accessibilityRole="alert"
            style={styles.errorText}
          >
            {error || motion.error}
          </Text>
        </View>
      )}

      {/* Identidad */}

      <View style={styles.footer}>
        <Text style={styles.brand}>
          COSMOS
        </Text>

        <Text style={styles.code}>
          SYSTEM CONTROL INTERFACE
        </Text>

        <Text style={styles.footerText}>
          Beyond Earth. Beyond the Observable.
        </Text>

        <Text style={styles.code}>
          LOCAL EXPEDITION SYSTEM / V0.1.0
        </Text>
      </View>
    </FeaturePage>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  backArrow: {
    color: color.ice,
    fontSize: 30,
  },

  backText: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 10,
    letterSpacing: 0.7,
  },

  systemCard: {
    padding: 18,
    gap: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#537DFF44",
    backgroundColor: "#0A1222",
  },

  systemHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  systemIcon: {
    width: 58,
    height: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#75DFB544",
    backgroundColor: "#75DFB512",
    alignItems: "center",
    justifyContent: "center",
  },

  systemSymbol: {
    color: color.success,
    fontSize: 32,
  },

  systemContent: {
    flex: 1,
    gap: 5,
  },

  systemTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 22,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: color.success,
  },

  systemFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  status: {
    color: color.success,
    fontFamily: font.monoMedium,
    fontSize: 9,
  },

  section: {
    gap: 12,
    marginTop: 10,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  sectionTitle: {
    flex: 1,
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 19,
  },

  code: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  panel: {
    padding: 14,
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  qualityOption: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  qualityIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  qualitySymbol: {
    fontFamily: font.monoMedium,
    fontSize: 16,
  },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.muted,
    alignItems: "center",
    justifyContent: "center",
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  setting: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  iconText: {
    fontSize: 23,
    fontFamily: font.monoMedium,
  },

  settingContent: {
    flex: 1,
    gap: 5,
  },

  settingTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 15,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 18,
  },

  divider: {
    height: 1,
    backgroundColor: color.line,
  },

  note: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 18,
    paddingTop: 4,
  },

  dataRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  resetButton: {
    minHeight: 80,
    padding: 16,
    gap: 14,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FF667A44",
    backgroundColor: "#FF667A0A",
  },

  resetIcon: {
    color: color.danger,
    fontSize: 26,
  },

  resetTitle: {
    color: color.danger,
    fontFamily: font.semibold,
    fontSize: 15,
  },

  errorPanel: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF667A44",
    backgroundColor: "#FF667A12",
  },

  errorText: {
    color: color.danger,
    fontFamily: font.regular,
    fontSize: 13,
  },

  footer: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 10,
  },

  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 30,
    letterSpacing: 8,
  },

  footerText: {
    color: color.ice,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: "center",
    marginVertical: 6,
  },
});