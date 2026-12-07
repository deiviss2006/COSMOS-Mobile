import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { resourceById } from '../../assets/catalog';
import { reportResourceFailure } from '../../assets/diagnostics';

import {
  color,
  font,
  layout,
  space,
  styles,
  typeScale,
} from '../../design/theme';

import { InstrumentFrame } from '../../ui/InstrumentFrame';
import { OrbitalSystem } from '../../ui/OrbitalSystem';
import { SpaceBackground } from '../../ui/SpaceBackground';
import { TickRule } from '../../ui/TickRule';

export function Portrait({ id }: { id: string }) {
  const resource = resourceById(id);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!resource) {
      reportResourceFailure(id, 'unknown-id');
    }
  }, [id, resource]);

  if (!resource || failed) {
    return (
      <View style={local.portraitFallback}>
        <Text style={styles.body}>
          Retrato de la Tierra no disponible.
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={resource.source}
      accessibilityLabel={resource.title}
      accessible
      resizeMode="contain"
      style={local.portraitImage}
      onError={() => {
        reportResourceFailure(resource.id, 'decode');
        setFailed(true);
      }}
    />
  );
}

export default function Center() {
  const isFocused = usePathname() === '/';

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <SpaceBackground active={isFocused} />

      <View style={local.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={local.content}
        >
          <View style={local.masthead}>
            <View style={local.brandLockup}>
              <View
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={local.brandGlyph}
              >
                <View style={local.glyphOrbit} />
                <View style={local.glyphCore} />
              </View>
              <View>
                <Text style={local.brand}>COSMOS</Text>
                <Text style={local.brandSubtitle}>MOBILE / DEEP SPACE</Text>
              </View>
            </View>

            <View
              accessible
              accessibilityLabel="Sistemas locales disponibles"
              style={local.status}
            >
              <View style={local.statusDot} />
              <Text style={local.statusText}>LOCAL</Text>
            </View>
          </View>

          <TickRule />

          <View style={local.heading}>
            <Text style={styles.code}>EXPEDICIÓN / 001</Text>
            <Text
              accessibilityRole="header"
              accessibilityLabel="Centro de expedición"
              style={local.heroTitle}
            >
              <Text style={local.heroTitleLine}>Centro de</Text>
              {'\n'}
              <Text style={local.heroTitleAccent}>expedición</Text>
            </Text>
            <Text style={local.tagline}>BEYOND THE OBSERVABLE.</Text>
          </View>

          <InstrumentFrame label="SOL III / PLANETARY ORBIT">
            <OrbitalSystem active={isFocused}>
              <Portrait id="earth" />
            </OrbitalSystem>
          </InstrumentFrame>

          <View style={local.telemetry}>
            <View style={local.telemetryHeading}>
              <Text style={styles.code}>TELEMETRÍA DE MISIÓN</Text>
              <Text style={styles.codeMuted}>01 / 03</Text>
            </View>
            <View style={local.readoutRow}>
              <View style={local.readout}>
                <Text style={local.readoutLabel}>PUNTO DE PARTIDA</Text>
                <Text style={local.readoutValue}>TIERRA</Text>
              </View>
              <View style={local.readoutDivider} />
              <View style={local.readout}>
                <Text style={local.readoutLabel}>ESTADO DEL SISTEMA</Text>
                <Text style={local.readoutValue}>EN LÍNEA LOCAL</Text>
              </View>
            </View>
          </View>

          <View style={local.missionBrief}>
            <View style={local.briefIndex}>
              <Text style={local.briefIndexText}>01</Text>
              <View style={local.briefIndexRule} />
            </View>
            <View style={local.briefCopy}>
              <Text style={local.briefKicker}>ORIGEN / SISTEMA SOLAR</Text>
              <Text style={styles.subtitle}>El viaje empieza aquí.</Text>
              <Text style={styles.body}>
                Nuestro hogar, suspendido en la oscuridad. Una expedición
                hacia los mundos que aún esperan ser explorados.
              </Text>
            </View>
          </View>

          <View style={local.footer}>
            <Text style={styles.codeMuted}>COSMOS — MISSION LOG 001</Text>
            <Text style={styles.codeMuted}>V.0.1.0</Text>
          </View>
        </ScrollView>

      </View>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.pageGutter,
    paddingTop: space.md,
    paddingBottom: space.lg,
    gap: space.lg,
  },
  masthead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.md,
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandGlyph: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: color.orbitLine,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-25deg' }],
  },
  glyphOrbit: {
    width: 25,
    height: 10,
    borderWidth: 1,
    borderColor: color.ice,
    borderRadius: 12,
    transform: [{ rotate: '50deg' }],
  },
  glyphCore: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.ice,
    shadowColor: color.ice,
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 22,
    letterSpacing: 4.5,
  },
  brandSubtitle: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 1.15,
    marginTop: 2,
  },
  status: {
    minHeight: layout.minimumTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#58D6A955',
    backgroundColor: '#58D6A90B',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.success,
  },
  statusText: {
    color: color.success,
    fontFamily: font.monoMedium,
    fontSize: typeScale.micro,
    letterSpacing: 1.3,
  },
  heading: {
    gap: 8,
    paddingTop: 2,
  },
  heroTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 53,
    lineHeight: 55,
    letterSpacing: -2.7,
  },
  heroTitleLine: {
    color: color.text,
  },
  heroTitleAccent: {
    color: color.ice,
  },
  tagline: {
    color: color.muted,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
    letterSpacing: 2.2,
  },
  portraitImage: {
    width: '100%',
    height: '100%',
  },
  portraitFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.md,
  },
  telemetry: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: color.line,
    paddingVertical: 13,
    gap: 14,
  },
  telemetryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: space.md,
  },
  readout: {
    flex: 1,
    gap: 6,
  },
  readoutDivider: {
    width: 1,
    backgroundColor: color.line,
  },
  readoutLabel: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.9,
  },
  readoutValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
    letterSpacing: 1.1,
  },
  missionBrief: {
    flexDirection: 'row',
    gap: space.md,
    paddingTop: 4,
  },
  briefIndex: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 2,
  },
  briefIndexText: {
    color: color.orbit,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
  },
  briefIndexRule: {
    flex: 1,
    width: 1,
    minHeight: 54,
    backgroundColor: color.orbitLine,
  },
  briefCopy: {
    flex: 1,
    gap: 9,
  },
  briefKicker: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 1.4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.sm,
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: space.md,
  },
});
