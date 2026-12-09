
import { usePathname, useRouter } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color, font, layout } from '../design/theme';

type IconName =
  | 'center'
  | 'planet'
  | 'scanner'
  | 'ship'
  | 'archive';

const destinations = [
  {
    href: '/',
    label: 'Centro',
    code: 'Centro',
    icon: 'center',
  },
  {
    href: '/explorer',
    label: 'Explorador',
    code: 'Explorar',
    icon: 'planet',
  },
  {
    href: '/laboratory',
    label: 'Laboratorio orbital',
    code: 'Laboratorio',
    icon: 'scanner',
  },
  {
    href: '/odyssey',
    label: 'COSMOS Odyssey',
    code: 'Odyssey',
    icon: 'ship',
  },
] as const;

function isArchivePath(pathname: string) {
  return (
    pathname === '/archive' ||
    pathname === '/settings' ||
    pathname === '/credits' ||
    pathname === '/renderer-probe'
  );
}

function DockIcon({
  name,
  selected,
}: {
  name: IconName;
  selected: boolean;
}) {
  const tint = selected ? color.ice : color.muted;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={local.icon}
    >
      {name === 'center' && (
        <>
          <View
            style={[
              local.centerRing,
              { borderColor: tint },
            ]}
          />
          <View
            style={[
              local.centerCore,
              { backgroundColor: tint },
            ]}
          />
          <View
            style={[
              local.centerSatellite,
              { backgroundColor: tint },
            ]}
          />
        </>
      )}

      {name === 'planet' && (
        <>
          <View
            style={[
              local.planet,
              { borderColor: tint },
            ]}
          />
          <View
            style={[
              local.planetOrbit,
              { borderColor: tint },
            ]}
          />
        </>
      )}

      {name === 'scanner' && (
        <>
          <View
            style={[
              local.scanFrame,
              { borderColor: tint },
            ]}
          />
          <View
            style={[
              local.scanCore,
              { borderColor: tint },
            ]}
          />
          <View
            style={[
              local.scanLine,
              { backgroundColor: tint },
            ]}
          />
        </>
      )}

      {name === 'ship' && (
        <>
          <View
            style={[
              local.shipBody,
              { borderBottomColor: tint },
            ]}
          />
          <View style={local.shipWindow} />
          <View
            style={[
              local.shipTrail,
              { backgroundColor: tint },
            ]}
          />
        </>
      )}

      {name === 'archive' && (
        <>
          <View
            style={[
              local.archiveLayer,
              { borderColor: tint, top: 3 },
            ]}
          />
          <View
            style={[
              local.archiveLayer,
              { borderColor: tint, top: 8 },
            ]}
          />
          <View
            style={[
              local.archiveLayer,
              { borderColor: tint, top: 13 },
            ]}
          />
        </>
      )}
    </View>
  );
}

export function NavigationDock() {
  const pathname = usePathname();
  const router = useRouter();
  const archiveSelected = isArchivePath(pathname);

  return (
    <SafeAreaView
      edges={['bottom']}
      style={local.safeArea}
    >
      <View
        accessibilityRole="tablist"
        style={local.dock}
      >
        {destinations.map((destination) => {
          const selected =
            pathname === destination.href;

          return (
            <Pressable
              key={destination.href}
              accessibilityRole="tab"
              accessibilityLabel={destination.label}
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) {
                  router.push(destination.href);
                }
              }}
              style={({ pressed }) => [
                local.destination,
                pressed && local.pressed,
              ]}
            >
              <View
                style={[
                  local.iconSurface,
                  selected && local.selectedSurface,
                ]}
              >
                <DockIcon
                  name={destination.icon}
                  selected={selected}
                />
              </View>

              <Text
                numberOfLines={1}
                style={[
                  local.label,
                  selected && local.selectedText,
                ]}
              >
                {destination.code}
              </Text>

              {selected && (
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                  style={local.marker}
                />
              )}
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Archivo, configuración y créditos"
          accessibilityState={{
            selected: archiveSelected,
          }}
          onPress={() => {
            if (!archiveSelected) {
              router.push('/archive');
            }
          }}
          style={({ pressed }) => [
            local.destination,
            pressed && local.pressed,
          ]}
        >
          <View
            style={[
              local.iconSurface,
              archiveSelected &&
                local.selectedSurface,
            ]}
          >
            <DockIcon
              name="archive"
              selected={archiveSelected}
            />
          </View>

          <Text
            numberOfLines={1}
            style={[
              local.label,
              archiveSelected &&
                local.selectedText,
            ]}
          >
            Archivo
          </Text>

          {archiveSelected && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no"
              style={local.marker}
            />
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  safeArea: {
    backgroundColor: color.deep,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },

  dock: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 6,
    paddingVertical: 6,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },

  destination: {
    flex: 1,
    minWidth: 0,
    minHeight: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 2,
    paddingBottom: 7,
    borderRadius: 12,
  },

  pressed: {
    backgroundColor: color.panelPressed,
  },

  iconSurface: {
    width: 46,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedSurface: {
    backgroundColor: '#172D48',
  },

  icon: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: color.muted,
    fontFamily: font.medium,
    fontSize: 10,
  },

  selectedText: {
    color: color.ice,
    fontFamily: font.semibold,
  },

  marker: {
    position: 'absolute',
    bottom: 0,
    width: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: color.ice,
  },

  centerRing: {
    width: 19,
    height: 19,
    borderWidth: 1.4,
    borderRadius: 10,
  },

  centerCore: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  centerSatellite: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    top: 3,
    right: 4,
  },

  planet: {
    width: 17,
    height: 17,
    borderWidth: 1.5,
    borderRadius: 9,
  },

  planetOrbit: {
    position: 'absolute',
    width: 26,
    height: 9,
    borderWidth: 1.3,
    borderRadius: 13,
    transform: [{ rotate: '-35deg' }],
  },

  scanFrame: {
    width: 22,
    height: 22,
    borderWidth: 1.3,
    borderRadius: 5,
  },

  scanCore: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderWidth: 1,
    borderRadius: 6,
  },

  scanLine: {
    position: 'absolute',
    width: 24,
    height: 1.5,
  },

  shipBody: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 21,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginBottom: 4,
  },

  shipWindow: {
    position: 'absolute',
    top: 10,
    width: 4,
    height: 6,
    borderRadius: 2,
    backgroundColor: color.deep,
  },

  shipTrail: {
    position: 'absolute',
    bottom: 0,
    width: 3,
    height: 4,
    borderRadius: 2,
  },

  archiveLayer: {
    position: 'absolute',
    width: 18,
    height: 9,
    borderWidth: 1.2,
    borderRadius: 2,
    transform: [{ rotate: '-12deg' }],
    backgroundColor: color.deep,
  },
});
