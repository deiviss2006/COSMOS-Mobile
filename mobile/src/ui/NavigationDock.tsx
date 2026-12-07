import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color, font, layout } from '../design/theme';

const destinations = [
  { href: '/', label: 'Centro', code: 'CENTRO' },
  { href: '/explorer', label: 'Explorador', code: 'EXPLORAR' },
  { href: '/laboratory', label: 'Laboratorio orbital', code: 'LABORATORIO' },
  { href: '/odyssey', label: 'COSMOS Odyssey', code: 'ODYSSEY' },
] as const;

function isArchivePath(pathname: string) {
  return pathname === '/archive'
    || pathname === '/settings'
    || pathname === '/credits'
    || pathname === '/renderer-probe';
}

export function NavigationDock() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SafeAreaView edges={['bottom']} style={local.safeArea}>
      <View accessibilityRole="tablist" style={local.dock}>
        {destinations.map((destination, index) => {
          const selected = pathname === destination.href;
          return (
            <Pressable
              key={destination.href}
              accessibilityRole="tab"
              accessibilityLabel={destination.label}
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) router.push(destination.href);
              }}
              style={({ pressed }) => [local.destination, pressed && local.pressed]}
            >
              <Text style={[local.index, selected && local.selectedText]}>
                0{index + 1}
              </Text>
              <Text numberOfLines={1} style={[local.label, selected && local.selectedText]}>
                {destination.code}
              </Text>
              {selected && <View accessibilityElementsHidden style={local.marker} />}
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Archivo, configuración y créditos"
          accessibilityState={{ selected: isArchivePath(pathname) }}
          onPress={() => {
            if (!isArchivePath(pathname)) router.push('/archive');
          }}
          style={({ pressed }) => [
            local.destination,
            isArchivePath(pathname) && local.archiveSelected,
            pressed && local.pressed,
          ]}
        >
          <Text style={[local.index, isArchivePath(pathname) && local.selectedText]}>+</Text>
          <Text style={[local.label, isArchivePath(pathname) && local.selectedText]}>ARCHIVO</Text>
          {isArchivePath(pathname) && <View accessibilityElementsHidden style={local.marker} />}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  safeArea: {
    backgroundColor: '#070B13F5',
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  dock: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: Math.max(4, layout.pageGutter / 4),
  },
  destination: {
    flex: 1,
    minWidth: 0,
    minHeight: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 2,
  },
  pressed: {
    backgroundColor: color.panelPressed,
  },
  index: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },
  label: {
    color: color.muted,
    fontFamily: font.monoMedium,
    fontSize: 8,
    letterSpacing: 0.3,
  },
  selectedText: {
    color: color.ice,
  },
  archiveSelected: {
    borderLeftWidth: 1,
    borderLeftColor: color.orbitLine,
  },
  marker: {
    position: 'absolute',
    top: 0,
    width: 18,
    height: 2,
    backgroundColor: color.ice,
  },
});
