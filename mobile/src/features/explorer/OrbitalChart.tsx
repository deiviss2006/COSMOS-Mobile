import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { color, font, layout } from '../../design/theme';
import type { CatalogEntry } from '../../domain/science';

type Props = {
  entries: readonly CatalogEntry[];
  selectedId: string;
  onSelect: (id: string) => void;
};

const shortNames: Record<string, string> = {
  sol: 'S',
  mercurio: 'ME',
  venus: 'V',
  tierra: 'T',
  luna: 'L',
  marte: 'MA',
  'cinturon-principal': 'CP',
  ceres: 'CE',
  jupiter: 'J',
  saturno: 'SA',
  urano: 'U',
  neptuno: 'N',
  pluton: 'P',
  'cinturon-kuiper': 'CK',
};

const positions: Record<string, { left: `${number}%`; top: `${number}%` }> = {
  sol: { left: '50%', top: '50%' },
  mercurio: { left: '50%', top: '17%' },
  venus: { left: '68%', top: '25%' },
  tierra: { left: '82%', top: '45%' },
  luna: { left: '75%', top: '67%' },
  marte: { left: '56%', top: '81%' },
  'cinturon-principal': { left: '38%', top: '78%' },
  ceres: { left: '24%', top: '64%' },
  jupiter: { left: '18%', top: '43%' },
  saturno: { left: '27%', top: '25%' },
  urano: { left: '46%', top: '13%' },
  neptuno: { left: '71%', top: '16%' },
  pluton: { left: '86%', top: '75%' },
  'cinturon-kuiper': { left: '13%', top: '76%' },
};

export function OrbitalChart({ entries, selectedId, onSelect }: Props) {
  return (
    <View>
      <View
        accessibilityLabel="Carta orbital interactiva del Sistema Solar"
        style={local.chart}
      >
        <View accessibilityElementsHidden style={[local.orbit, local.orbitOuter]} />
        <View accessibilityElementsHidden style={[local.orbit, local.orbitMid]} />
        <View accessibilityElementsHidden style={[local.orbit, local.orbitInner]} />
        <View accessibilityElementsHidden style={local.axisHorizontal} />
        <View accessibilityElementsHidden style={local.axisVertical} />
        {entries.map(entry => {
          const position = positions[entry.id];
          if (!position) return null;
          const selected = entry.id === selectedId;
          return (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={entry.name}
              accessibilityHint="Selecciona este destino orbital"
              accessibilityState={{ selected }}
              onPress={() => onSelect(entry.id)}
              style={({ pressed }) => [
                local.node,
                position,
                selected && local.nodeSelected,
                pressed && local.nodePressed,
              ]}
            >
              <Text style={[local.nodeText, selected && local.nodeTextSelected]}>
                {shortNames[entry.id] ?? entry.name.slice(0, 2).toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
        <View accessibilityElementsHidden style={local.solarCore}>
          <View style={local.coreGlow} />
          <Text style={local.coreLabel}>SOL</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={local.selector}
      >
        {entries.map(entry => {
          const selected = entry.id === selectedId;
          return (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={`Seleccionar ${entry.name}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(entry.id)}
              style={({ pressed }) => [
                local.selectorItem,
                selected && local.selectorItemSelected,
                pressed && local.nodePressed,
              ]}
            >
              <Text style={[local.selectorIndex, selected && local.nodeTextSelected]}>
                {shortNames[entry.id]}
              </Text>
              <Text numberOfLines={1} style={[local.selectorText, selected && local.nodeTextSelected]}>
                {entry.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  chart: {
    width: '100%',
    aspectRatio: 1.2,
    maxHeight: 310,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#070B13D9',
  },
  orbit: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    left: '50%',
    borderWidth: 1,
    borderRadius: 1000,
    transform: [{ translateX: -1 }, { translateY: -1 }],
  },
  orbitOuter: {
    width: '94%',
    height: '92%',
    borderColor: '#4777FF35',
  },
  orbitMid: {
    width: '68%',
    height: '68%',
    borderColor: '#63D8FF35',
  },
  orbitInner: {
    width: '42%',
    height: '42%',
    borderColor: '#4777FF55',
  },
  axisHorizontal: {
    position: 'absolute',
    left: '5%',
    right: '5%',
    top: '50%',
    height: 1,
    backgroundColor: '#34425955',
  },
  axisVertical: {
    position: 'absolute',
    top: '5%',
    bottom: '5%',
    left: '50%',
    width: 1,
    backgroundColor: '#34425944',
  },
  node: {
    position: 'absolute',
    width: 48,
    height: 48,
    marginLeft: -24,
    marginTop: -24,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: color.orbitLine,
    backgroundColor: color.deep,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  nodeSelected: {
    borderWidth: 2,
    borderColor: color.ice,
    backgroundColor: '#15334A',
    shadowColor: color.ice,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  nodePressed: {
    backgroundColor: color.panelPressed,
    transform: [{ scale: 0.94 }],
  },
  nodeText: {
    color: color.muted,
    fontFamily: font.monoMedium,
    fontSize: 10,
  },
  nodeTextSelected: {
    color: color.ice,
  },
  solarCore: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 50,
    height: 50,
    marginLeft: -25,
    marginTop: -25,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6BD61',
  },
  coreGlow: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F6BD6133',
  },
  coreLabel: {
    color: color.void,
    fontFamily: font.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
  },
  selector: {
    gap: 8,
    paddingVertical: 12,
    paddingRight: layout.pageGutter,
  },
  selectorItem: {
    minHeight: 48,
    minWidth: 58,
    maxWidth: 110,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: color.line,
    paddingHorizontal: 7,
    gap: 2,
  },
  selectorItemSelected: {
    borderBottomWidth: 2,
    borderBottomColor: color.ice,
  },
  selectorIndex: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
  },
  selectorText: {
    color: color.text,
    fontFamily: font.regular,
    fontSize: 11,
  },
});
