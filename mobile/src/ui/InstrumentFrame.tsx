import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, space } from '../design/theme';

type Props = { label: string; children: ReactNode };

// Marco tipo visor con esquinas y rótulo. Solo el contenido interior es accesible.
export function InstrumentFrame({ label, children }: Props) {
  return (
    <View style={frame.root}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={frame.header}
      >
        <Text style={frame.label}>{label}</Text>
      </View>
      <View style={frame.body}>
        {children}
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[frame.corner, frame.topLeft]}
        />
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[frame.corner, frame.topRight]}
        />
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[frame.corner, frame.bottomLeft]}
        />
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[frame.corner, frame.bottomRight]}
        />
      </View>
    </View>
  );
}

const SIZE = 18;
const WIDTH = 2;

const frame = StyleSheet.create({
  root: { gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center' },
  label: { color: color.muted, fontFamily: 'monospace', letterSpacing: 1.8, fontSize: 12 },
  body: { backgroundColor: color.void, borderColor: color.line, borderWidth: 1 },
  corner: { position: 'absolute', width: SIZE, height: SIZE, borderColor: color.ice },
  topLeft: { top: 0, left: 0, borderTopWidth: WIDTH, borderLeftWidth: WIDTH },
  topRight: { top: 0, right: 0, borderTopWidth: WIDTH, borderRightWidth: WIDTH },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: WIDTH, borderLeftWidth: WIDTH },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: WIDTH, borderRightWidth: WIDTH },
});
