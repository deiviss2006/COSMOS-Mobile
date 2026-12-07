import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  Image,
  Pressable,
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
  styles,
} from '../../design/theme';

import { SpaceBackground } from '../../ui/SpaceBackground';
import { OrbitalSystem } from '../../ui/OrbitalSystem';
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
      <View style={styles.fallback}>
        <Text style={styles.body}>
          Retrato de la Tierra no disponible.
        </Text>
      </View>
    );
  }

  return (
    <View style={local.portraitBox}>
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
    </View>
  );
}

export default function Center() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.page}>
      <SpaceBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={local.content}
      >
        {/* Identidad de la expedición */}

        <View style={styles.topbar}>
          <View>
            <Text style={local.brand}>COSMOS</Text>
            <Text style={local.brandSubtitle}>
              MOBILE / EXPEDITION
            </Text>
          </View>

          <View style={local.status}>
            <View style={local.statusDot} />
            <Text style={local.statusText}>
              MODO LOCAL
            </Text>
          </View>
        </View>

        <TickRule />

        {/* Encabezado editorial */}

        <View style={local.heading}>
          <Text style={styles.code}>
            EXPEDICIÓN / 001
          </Text>

          <Text
            accessibilityRole="header"
            style={styles.title}
          >
            Centro de expedición
          </Text>

          <Text style={local.tagline}>
            Beyond the Observable.
          </Text>
        </View>

        {/* Experiencia orbital */}

        <OrbitalSystem>
          <Portrait id="earth" />
        </OrbitalSystem>

        {/* Información de la misión */}

        <View style={local.mission}>
          <View style={styles.topbar}>
            <Text style={styles.code}>
              TIERRA · SOL III
            </Text>

            <Text style={styles.codeMuted}>
              SECTOR 01
            </Text>
          </View>

          <Text style={styles.subtitle}>
            Nuestro punto de partida.
          </Text>

          <Text style={styles.body}>
            La Tierra vista desde la órbita.
            El inicio de una expedición hacia
            los límites del sistema solar.
          </Text>
        </View>

        {/* Créditos y recursos */}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Créditos"
          accessibilityHint="Abre las atribuciones de los recursos incluidos"
          onPress={() => router.push('/credits')}
          style={({ pressed }) => [
            styles.action,
            pressed && styles.actionPressed,
          ]}
        >
          <View style={local.creditInfo}>
            <Text style={styles.actionText}>
              Créditos
            </Text>

            <Text style={styles.codeMuted}>
              ARCHIVO DE MISIÓN
            </Text>
          </View>

          <Text
            accessibilityElementsHidden
            importantForAccessibility="no"
            style={styles.chevron}
          >
            ›
          </Text>
        </Pressable>

        {/* Pie de expedición */}

        <View style={local.footer}>
          <Text style={styles.codeMuted}>
            COSMOS / MOBILE
          </Text>

          <Text style={styles.codeMuted}>
            V.0.1.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 24,
  },

  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 27,
    letterSpacing: 6,
  },

  brandSubtitle: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 4,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#58D6A933',
    backgroundColor: '#58D6A909',
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  statusText: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },

  heading: {
    gap: 10,
    paddingTop: 8,
  },

  tagline: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 18,
    lineHeight: 25,
  },

  portraitBox: {
    width: '100%',
    aspectRatio: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },

  portraitImage: {
    width: '100%',
    height: '100%',
  },

  mission: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: 20,
    gap: 12,
  },

  creditInfo: {
    flex: 1,
    gap: 5,
  },

  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: 20,
  },
});