
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { color, font, space } from '../design/theme';

type Props = {
  label: string;
  children: ReactNode;
};

export function InstrumentFrame({
  label,
  children,
}: Props) {
  return (
    <View style={local.root}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={local.header}
      >
        <View style={local.indicator} />

        <Text style={local.label}>
          {label}
        </Text>

        <View style={local.headerLine} />
      </View>

      <View style={local.body}>
        {children}

        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={local.overlay}
        >
          <View style={[local.corner, local.topLeft]} />
          <View style={[local.corner, local.topRight]} />
          <View style={[local.corner, local.bottomLeft]} />
          <View style={[local.corner, local.bottomRight]} />
        </View>
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  root: {
    gap: space.sm,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  indicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  label: {
    color: color.muted,
    fontFamily: font.mono,
    letterSpacing: 1.1,
    fontSize: 10,
    flexShrink: 1,
  },

  headerLine: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  body: {
    position: 'relative',
    backgroundColor: 'transparent',
    borderRadius: 16,
    overflow: 'hidden',
  },

  overlay: {
    ...StyleSheet.absoluteFill,
  },

  corner: {
    position: 'absolute',
    width: 13,
    height: 13,
    borderColor: '#81DFFF65',
  },

  topLeft: {
    top: 8,
    left: 8,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },

  topRight: {
    top: 8,
    right: 8,
    borderTopWidth: 1,
    borderRightWidth: 1,
  },

  bottomLeft: {
    bottom: 8,
    left: 8,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  },

  bottomRight: {
    bottom: 8,
    right: 8,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
});
