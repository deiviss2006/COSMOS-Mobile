import { StyleSheet, View } from 'react-native';
import { color } from '../design/theme';

const TICKS = 41;

// Regla de marcas de instrumento. Es decorativa y no se anuncia con lectores de pantalla.
export function TickRule() {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={rule.row}
    >
      {Array.from({ length: TICKS }, (_, i) => (
        <View key={i} style={[rule.tick, i % 10 === 0 ? rule.major : i % 5 === 0 ? rule.mid : null]} />
      ))}
    </View>
  );
}

const rule = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 12 },
  tick: { width: 1, height: 4, backgroundColor: color.line },
  mid: { height: 7, backgroundColor: color.muted },
  major: { height: 12, backgroundColor: color.orbit },
});
