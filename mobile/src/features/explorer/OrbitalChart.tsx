
import { useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  color,
  font,
} from '../../design/theme';

import type {
  CatalogEntry,
} from '../../domain/science';

type Props = {
  entries: readonly CatalogEntry[];
  selectedId: string;
  onSelect: (id: string) => void;
};

type PlanetAppearance = {
  color: string;
  highlight: string;
  size: number;
  orbit: number;
  angle: number;
};

const appearances: Record<string, PlanetAppearance> = {
  sol: {
    color: '#FFB74D',
    highlight: '#FFE6A1',
    size: 30,
    orbit: 0,
    angle: 0,
  },

  mercurio: {
    color: '#8C8279',
    highlight: '#C7BDB0',
    size: 7,
    orbit: 0.19,
    angle: 205,
  },

  venus: {
    color: '#C99C65',
    highlight: '#F0D4A3',
    size: 10,
    orbit: 0.29,
    angle: 310,
  },

  tierra: {
    color: '#3478C7',
    highlight: '#80D6F1',
    size: 13,
    orbit: 0.39,
    angle: 40,
  },

  luna: {
    color: '#A8ADB5',
    highlight: '#DDE0E6',
    size: 5,
    orbit: 0.46,
    angle: 40,
  },

  marte: {
    color: '#B75C43',
    highlight: '#E9A17B',
    size: 10,
    orbit: 0.49,
    angle: 135,
  },

  'cinturon-principal': {
    color: '#827568',
    highlight: '#B6A89A',
    size: 9,
    orbit: 0.57,
    angle: 260,
  },

  ceres: {
    color: '#817A76',
    highlight: '#C0B8AE',
    size: 7,
    orbit: 0.59,
    angle: 15,
  },

  jupiter: {
    color: '#C4A083',
    highlight: '#F2D7B5',
    size: 23,
    orbit: 0.66,
    angle: 190,
  },

  saturno: {
    color: '#CBB17C',
    highlight: '#F1DDB2',
    size: 19,
    orbit: 0.76,
    angle: 320,
  },

  urano: {
    color: '#75B8C5',
    highlight: '#BDE9ED',
    size: 14,
    orbit: 0.85,
    angle: 115,
  },

  neptuno: {
    color: '#436DC4',
    highlight: '#8DAEF7',
    size: 14,
    orbit: 0.94,
    angle: 240,
  },

  pluton: {
    color: '#A08B7E',
    highlight: '#D6C0AE',
    size: 7,
    orbit: 1,
    angle: 65,
  },

  'cinturon-kuiper': {
    color: '#667F9C',
    highlight: '#A5C5E8',
    size: 8,
    orbit: 1,
    angle: 165,
  },
};

const fallbackAppearance: PlanetAppearance = {
  color: '#537DFF',
  highlight: '#81DFFF',
  size: 10,
  orbit: 0.8,
  angle: 0,
};

const orbitalRadii = [
  0.19,
  0.29,
  0.39,
  0.49,
  0.66,
  0.76,
  0.85,
  0.94,
  1,
];

const asteroidParticles = Array.from(
  { length: 65 },
  (_, index) => ({
    angle: (index / 65) * Math.PI * 2,
    offset: ((index * 17) % 9) / 100,
    size: index % 5 === 0 ? 2.5 : 1.5,
    opacity: 0.2 + (index % 4) * 0.15,
  }),
);

const stars = Array.from(
  { length: 35 },
  (_, index) => ({
    x: ((index * 73 + 11) % 100) / 100,
    y: ((index * 37 + 19) % 100) / 100,
    size: index % 7 === 0 ? 2 : 1,
    opacity: 0.15 + (index % 5) * 0.12,
  }),
);

function appearanceFor(id: string) {
  return appearances[id] ?? fallbackAppearance;
}

function PlanetSymbol({
  id,
  size,
}: {
  id: string;
  size: number;
}) {
  const appearance = appearanceFor(id);

  const isRegion =
    id === 'cinturon-principal' ||
    id === 'cinturon-kuiper';

  if (isRegion) {
    return (
      <View
        style={{
          width: size,
          height: size,
        }}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <View
            key={index}
            style={{
              position: 'absolute',
              width: Math.max(2, size * 0.17),
              height: Math.max(2, size * 0.17),
              borderRadius: 4,
              backgroundColor: appearance.highlight,
              left: ((index * 37) % 75) / 100 * size,
              top: ((index * 61) % 75) / 100 * size,
              opacity: 0.5 + (index % 3) * 0.2,
            }}
          />
        ))}
      </View>
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[
        local.planetSymbol,
        {
          width: size,
          height: size,
        },
      ]}
    >
      {id === 'sol' && (
        <View
          style={{
            position: 'absolute',
            width: size * 1.65,
            height: size * 1.65,
            borderRadius: size,
            backgroundColor: '#FFB74D16',
          }}
        />
      )}

      <View
        style={[
          local.planetSurface,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: appearance.color,
          },
        ]}
      >
        <View
          style={[
            local.planetHighlight,
            {
              width: size * 0.65,
              height: size * 0.65,
              borderRadius: size / 2,
              backgroundColor: appearance.highlight,
            },
          ]}
        />

        {id !== 'sol' && (
          <View
            style={[
              local.planetShadow,
              {
                width: size * 0.85,
                height: size,
                borderRadius: size / 2,
              },
            ]}
          />
        )}

        {id === 'tierra' && (
          <>
            <View
              style={[
                local.continent,
                {
                  width: size * 0.35,
                  height: size * 0.24,
                  left: size * 0.16,
                  top: size * 0.2,
                },
              ]}
            />

            <View
              style={[
                local.continent,
                {
                  width: size * 0.19,
                  height: size * 0.35,
                  left: size * 0.5,
                  top: size * 0.43,
                },
              ]}
            />
          </>
        )}

        {id === 'jupiter' && (
          <>
            {Array.from({ length: 4 }, (_, index) => (
              <View
                key={index}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: size * (0.18 + index * 0.19),
                  height: size * 0.09,
                  backgroundColor:
                    index % 2 === 0
                      ? '#795A46'
                      : '#F2D7B5',
                  opacity: 0.6,
                }}
              />
            ))}
          </>
        )}
      </View>

      {id === 'saturno' && (
        <View
          style={{
            position: 'absolute',
            width: size * 1.75,
            height: size * 0.5,
            borderWidth: Math.max(1, size * 0.06),
            borderColor: '#E2C99A',
            borderRadius: size,
            transform: [{ rotate: '-25deg' }],
          }}
        />
      )}
    </View>
  );
}

export function OrbitalChart({
  entries,
  selectedId,
  onSelect,
}: Props) {
  const [chartWidth, setChartWidth] = useState(0);

  const chartHeight = Math.min(
    300,
    chartWidth * 0.9,
  );

  const centerX = chartWidth / 2;
  const centerY = chartHeight / 2;

  const radiusX = Math.max(
    0,
    centerX - 23,
  );

  const radiusY = Math.max(
    0,
    centerY - 23,
  );

  const selectedEntry = entries.find(
    entry => entry.id === selectedId,
  );

  return (
    <View style={local.container}>
      <View
        style={local.chart}
        onLayout={event => {
          setChartWidth(
            event.nativeEvent.layout.width,
          );
        }}
      >
        {chartWidth > 0 && (
          <View
            style={{
              width: chartWidth,
              height: chartHeight,
            }}
          >
            {/* Fondo estelar */}

            <View
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            >
              {stars.map((star, index) => (
                <View
                  key={index}
                  style={{
                    position: 'absolute',
                    left: star.x * chartWidth,
                    top: star.y * chartHeight,
                    width: star.size,
                    height: star.size,
                    borderRadius: 3,
                    backgroundColor: '#DCEAFF',
                    opacity: star.opacity,
                  }}
                />
              ))}

              {/* Ejes de referencia */}

              <View style={local.horizontalAxis} />
              <View style={local.verticalAxis} />

              {/* Órbitas concéntricas */}

              {orbitalRadii.map((orbit, index) => {
                const width = radiusX * orbit * 2;
                const height = radiusY * orbit * 2;

                return (
                  <View
                    key={orbit}
                    style={[
                      local.orbit,
                      {
                        width,
                        height,
                        left: centerX - width / 2,
                        top: centerY - height / 2,
                        borderColor:
                          index % 3 === 0
                            ? '#537DFF40'
                            : '#537DFF22',
                      },
                    ]}
                  />
                );
              })}

              {/* Cinturón de asteroides */}

              {asteroidParticles.map((particle, index) => {
                const orbit =
                  0.54 + particle.offset;

                return (
                  <View
                    key={index}
                    style={{
                      position: 'absolute',
                      left:
                        centerX +
                        Math.cos(particle.angle) *
                          radiusX *
                          orbit,

                      top:
                        centerY +
                        Math.sin(particle.angle) *
                          radiusY *
                          orbit,

                      width: particle.size,
                      height: particle.size,
                      borderRadius: 3,
                      backgroundColor: '#B3A38D',
                      opacity: particle.opacity,
                    }}
                  />
                );
              })}
            </View>

            {/* Cuerpos celestes interactivos */}

            {entries.map(entry => {
              const appearance =
                appearanceFor(entry.id);

              const angle =
                (appearance.angle * Math.PI) / 180;

              const x =
                centerX +
                Math.cos(angle) *
                  radiusX *
                  appearance.orbit;

              const y =
                centerY +
                Math.sin(angle) *
                  radiusY *
                  appearance.orbit;

              const selected =
                entry.id === selectedId;

              return (
                <Pressable
                  key={entry.id}
                  accessibilityRole="button"
                  accessibilityLabel={entry.name}
                  accessibilityHint="Selecciona este destino orbital"
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(entry.id)}
                  style={({ pressed }) => [
                    local.orbitalNode,
                    {
                      left: x - 18,
                      top: y - 18,
                      zIndex: selected ? 5 : 2,
                    },
                    pressed && local.pressed,
                  ]}
                >
                  {selected && (
                    <View
                      pointerEvents="none"
                      style={local.selectedHalo}
                    />
                  )}

                  <PlanetSymbol
                    id={entry.id}
                    size={appearance.size}
                  />

                  {selected && (
                    <View
                      pointerEvents="none"
                      style={local.selectedDot}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        <View
          pointerEvents="none"
          style={local.chartTop}
        >
          <Text style={local.chartCode}>
            SOL / SYSTEM
          </Text>

          <View style={local.liveIndicator}>
            <View style={local.liveDot} />

            <Text style={local.liveText}>
              ACTIVO
            </Text>
          </View>
        </View>

        <View
          pointerEvents="none"
          style={local.chartBottom}
        >
          <Text style={local.chartCode}>
            MAPA ILUSTRATIVO
          </Text>

          <Text style={local.chartCode}>
            {entries.length} DESTINOS
          </Text>
        </View>
      </View>

      {/* Destino actual */}

      <View style={local.selectionHeader}>
        <View style={local.selectionInfo}>
          <View style={local.selectionDot} />

          <Text style={local.selectionLabel}>
            DESTINO SELECCIONADO
          </Text>
        </View>

        <Text style={local.selectionName}>
          {selectedEntry?.name ?? '—'}
        </Text>
      </View>

      {/* Selector horizontal */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={local.selector}
      >
        {entries.map((entry, index) => {
          const selected =
            entry.id === selectedId;

          return (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={`Seleccionar ${entry.name}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(entry.id)}
              style={({ pressed }) => [
                local.selectorItem,
                selected && local.selectorSelected,
                pressed && local.pressed,
              ]}
            >
              <Text
                style={[
                  local.selectorIndex,
                  selected && local.selectedText,
                ]}
              >
                {String(index + 1).padStart(2, '0')}
              </Text>

              <View style={local.preview}>
                <PlanetSymbol
                  id={entry.id}
                  size={
                    entry.id === 'sol'
                      ? 30
                      : 25
                  }
                />
              </View>

              <Text
                numberOfLines={2}
                style={[
                  local.selectorName,
                  selected && local.selectedText,
                ]}
              >
                {entry.name}
              </Text>

              <View
                style={[
                  local.selectorMarker,
                  selected && local.markerActive,
                ]}
              />
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={local.selectorHint}>
        Desliza para explorar todos los destinos
      </Text>
    </View>
  );
}

const local = StyleSheet.create({
  container: {
    width: '100%',
    gap: 12,
  },

  chart: {
    width: '100%',
    minHeight: 220,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#050810',
  },

  orbit: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 1,
  },

  horizontalAxis: {
    position: 'absolute',
    left: '5%',
    right: '5%',
    top: '50%',
    height: 1,
    backgroundColor: '#537DFF15',
  },

  verticalAxis: {
    position: 'absolute',
    top: '5%',
    bottom: '5%',
    left: '50%',
    width: 1,
    backgroundColor: '#537DFF15',
  },

  orbitalNode: {
    position: 'absolute',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedHalo: {
    position: 'absolute',
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.ice,
    backgroundColor: '#81DFFF12',
  },

  selectedDot: {
    position: 'absolute',
    right: 1,
    top: 1,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  planetSymbol: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  planetSurface: {
    overflow: 'hidden',
    position: 'relative',
  },

  planetHighlight: {
    position: 'absolute',
    left: -2,
    top: -2,
    opacity: 0.45,
  },

  planetShadow: {
    position: 'absolute',
    right: '-42%',
    bottom: '-15%',
    backgroundColor: '#02050C70',
  },

  continent: {
    position: 'absolute',
    borderRadius: 5,
    backgroundColor: '#82B68A',
    transform: [{ rotate: '28deg' }],
  },

  chartTop: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  chartBottom: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  chartCode: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.7,
  },

  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.success,
  },

  liveText: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 8,
  },

  selectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  selectionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  selectionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  selectionLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
  },

  selectionName: {
    color: color.ice,
    fontFamily: font.medium,
    fontSize: 13,
  },

  selector: {
    gap: 8,
    paddingVertical: 3,
    paddingRight: 8,
  },

  selectorItem: {
    width: 82,
    minHeight: 110,
    padding: 8,
    gap: 7,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  selectorSelected: {
    borderColor: color.ice,
    backgroundColor: '#102639',
  },

  selectorIndex: {
    alignSelf: 'flex-start',
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
  },

  preview: {
    height: 35,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectorName: {
    color: color.muted,
    fontFamily: font.medium,
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
  },

  selectedText: {
    color: color.ice,
  },

  selectorMarker: {
    width: 12,
    height: 2,
    borderRadius: 2,
    backgroundColor: color.line,
    marginTop: 'auto',
  },

  markerActive: {
    width: 20,
    backgroundColor: color.ice,
  },

  selectorHint: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    textAlign: 'center',
    lineHeight: 15,
  },

  pressed: {
    opacity: 0.75,
  },
});
