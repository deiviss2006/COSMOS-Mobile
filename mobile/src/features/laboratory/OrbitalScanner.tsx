
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  color,
  font,
  layout,
  space,
} from '../../design/theme';

export type ScanLayer =
  | 'optical'
  | 'grid'
  | 'latitude'
  | 'signal'
  | 'holographic';

type Props = {
  active: boolean;
  layer: ScanLayer;
  onToggle: () => void;
  onLayerChange: (layer: ScanLayer) => void;
};

const layers: {
  id: ScanLayer;
  code: string;
  title: string;
  subtitle: string;
  tone: string;
  description: string;
}[] = [
  {
    id: 'optical',
    code: '01',
    title: 'Óptico',
    subtitle: 'SUPERFICIE',
    tone: '#81DFFF',
    description:
      'Observación de la superficie original mediante las texturas locales del atlas.',
  },
  {
    id: 'grid',
    code: '02',
    title: 'Cartográfico',
    subtitle: 'RETÍCULA 15°',
    tone: '#75DFB5',
    description:
      'Meridianos y paralelos cada 15 grados sobre la geometría tridimensional.',
  },
  {
    id: 'signal',
    code: '03',
    title: 'Térmico',
    subtitle: 'SIMULACIÓN',
    tone: '#FFB45E',
    description:
      'Representación cromática de la intensidad tonal de la textura. No corresponde a temperaturas reales.',
  },
  {
    id: 'holographic',
    code: '04',
    title: 'Holográfico',
    subtitle: 'GEOMETRÍA',
    tone: '#8C7CFF',
    description:
      'Reconstrucción digital ilustrativa de la geometría del cuerpo celeste.',
  },
];

export function OrbitalScanner({
  active,
  layer,
  onToggle,
  onLayerChange,
}: Props) {
  const selected =
    layers.find(item => item.id === layer) ??
    layers[1];

  return (
    <View style={local.container}>
      {/* CABECERA DEL INSTRUMENTO */}

      <View style={local.header}>
        <View style={local.headerContent}>
          <Text style={local.eyebrow}>
            COSMOS / INSTRUMENTACIÓN
          </Text>

          <Text style={local.title}>
            Control de escaneo
          </Text>
        </View>

        <View
          style={[
            local.status,
            active && local.statusActive,
          ]}
        >
          <View
            style={[
              local.statusDot,
              active && local.statusDotActive,
            ]}
          />

          <Text
            style={[
              local.statusText,
              active && local.statusTextActive,
            ]}
          >
            {active ? 'ACTIVO' : 'STANDBY'}
          </Text>
        </View>
      </View>

      {/* ESTADO DEL INSTRUMENTO */}

      <View style={local.telemetry}>
        <View style={local.telemetryItem}>
          <Text style={local.telemetryLabel}>
            SISTEMA
          </Text>

          <Text style={local.telemetryValue}>
            {active ? 'OPERATIVO' : 'EN ESPERA'}
          </Text>
        </View>

        <View style={local.divider} />

        <View style={local.telemetryItem}>
          <Text style={local.telemetryLabel}>
            FUENTE
          </Text>

          <Text style={local.telemetryValue}>
            ATLAS LOCAL
          </Text>
        </View>

        <View style={local.divider} />

        <View style={local.telemetryItem}>
          <Text style={local.telemetryLabel}>
            MODO
          </Text>

          <Text
            style={[
              local.telemetryValue,
              active && {
                color: selected.tone,
              },
            ]}
          >
            {active
              ? selected.code + ' / 04'
              : 'OFF'}
          </Text>
        </View>
      </View>

      {/* CAPAS DE OBSERVACIÓN */}

      <View style={local.sectionHeading}>
        <Text style={local.sectionCode}>
          CAPAS DE OBSERVACIÓN
        </Text>

        <View style={local.sectionLine} />
      </View>

      <View
        accessibilityRole="radiogroup"
        style={local.layerGrid}
      >
        {layers.map(item => {
          const isSelected =
            item.id === layer ||
            (
              item.id === 'grid' &&
              layer === 'latitude'
            );

          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityLabel={item.title}
              accessibilityState={{
                selected: isSelected,
              }}
              onPress={() =>
                onLayerChange(item.id)
              }
              style={({ pressed }) => [
                local.layer,
                isSelected && {
                  borderColor: item.tone,
                  backgroundColor:
                    item.tone + '12',
                },
                pressed && local.pressed,
              ]}
            >
              <View style={local.layerHeader}>
                <Text
                  style={[
                    local.layerCode,
                    isSelected && {
                      color: item.tone,
                    },
                  ]}
                >
                  / {item.code}
                </Text>

                <View
                  style={[
                    local.indicator,
                    isSelected && {
                      backgroundColor:
                        item.tone,
                    },
                  ]}
                />
              </View>

              <Text
                style={[
                  local.layerTitle,
                  isSelected && {
                    color: item.tone,
                  },
                ]}
              >
                {item.title}
              </Text>

              <Text style={local.layerSubtitle}>
                {item.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* INFORMACIÓN DE LA CAPA */}

      <View
        style={[
          local.descriptionPanel,
          {
            borderLeftColor: selected.tone,
          },
        ]}
      >
        <Text
          style={[
            local.descriptionTitle,
            {
              color: selected.tone,
            },
          ]}
        >
          {selected.title.toUpperCase()}
        </Text>

        <Text style={local.description}>
          {selected.description}
        </Text>
      </View>

      {/* CONTROL PRINCIPAL */}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          active
            ? 'Desactivar escáner orbital'
            : 'Activar escáner orbital'
        }
        accessibilityState={{
          selected: active,
        }}
        onPress={onToggle}
        style={({ pressed }) => [
          local.action,
          active && local.actionActive,
          pressed && local.pressed,
        ]}
      >
        <View style={local.actionIcon}>
          <View
            style={[
              local.actionCore,
              active && local.actionCoreActive,
            ]}
          />
        </View>

        <View style={local.actionContent}>
          <Text style={local.actionTitle}>
            {active
              ? 'DETENER ESCÁNER'
              : 'INICIAR ESCÁNER'}
          </Text>

          <Text style={local.actionSubtitle}>
            {active
              ? 'Finalizar observación orbital'
              : 'Activar instrumentos de observación'}
          </Text>
        </View>

        <Text style={local.actionArrow}>
          {active ? '■' : '›'}
        </Text>
      </Pressable>

      <Text style={local.footer}>
        COSMOS — ORBITAL OBSERVATION SYSTEM
      </Text>
    </View>
  );
}

const local = StyleSheet.create({
  container: {
    padding: space.md,
    gap: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#080F1A',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },

  headerContent: {
    flex: 1,
    gap: 6,
  },

  eyebrow: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  title: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 20,
    letterSpacing: -0.5,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  statusActive: {
    borderColor: '#75DFB555',
    backgroundColor: '#75DFB512',
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.muted,
  },

  statusDotActive: {
    backgroundColor: color.success,
  },

  statusText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
  },

  statusTextActive: {
    color: color.success,
  },

  telemetry: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#050810',
  },

  telemetryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  telemetryLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
  },

  telemetryValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 9,
    textAlign: 'center',
  },

  divider: {
    width: 1,
    backgroundColor: color.line,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  sectionCode: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.7,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  layerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },

  layer: {
    width: '48.5%',
    minHeight: 94,
    padding: 12,
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  layerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  layerCode: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
  },

  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.line,
  },

  layerTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 15,
  },

  layerSubtitle: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
  },

  descriptionPanel: {
    padding: 12,
    gap: 7,
    borderLeftWidth: 2,
    borderRadius: 6,
    backgroundColor: color.deep,
  },

  descriptionTitle: {
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
  },

  action: {
    minHeight: layout.minimumTouchTarget,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#81DFFF66',
    backgroundColor: '#102639',
  },

  actionActive: {
    borderColor: '#FF667A66',
    backgroundColor: '#FF667A0D',
  },

  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#81DFFF66',
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionCore: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: color.ice,
  },

  actionCoreActive: {
    borderRadius: 2,
    backgroundColor: color.danger,
  },

  actionContent: {
    flex: 1,
    gap: 5,
  },

  actionTitle: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 11,
    letterSpacing: 0.5,
  },

  actionSubtitle: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 10,
  },

  actionArrow: {
    color: color.ice,
    fontSize: 20,
  },

  footer: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 7,
    letterSpacing: 0.6,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.65,
  },
});
