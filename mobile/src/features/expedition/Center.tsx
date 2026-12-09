
import { usePathname, useRouter } from 'expo-router';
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
  layout,
  space,
  styles,
} from '../../design/theme';

import { OrbitalSystem } from '../../ui/OrbitalSystem';
import { SpaceBackground } from '../../ui/SpaceBackground';

type Destination = {
  id: string;
  number: string;
  title: string;
  description: string;
  category: string;
  route:
    | '/explorer'
    | '/laboratory'
    | '/odyssey'
    | '/archive';
  accent: string;
};

const destinations: Destination[] = [
  {
    id: 'explorer',
    number: '01',
    title: 'Explorador',
    description: 'Descubre los mundos del sistema solar.',
    category: 'EXPLORACIÓN PLANETARIA',
    route: '/explorer',
    accent: '#81DFFF',
  },
  {
    id: 'laboratory',
    number: '02',
    title: 'Laboratorio',
    description: 'Compara planetas y escanea sus superficies.',
    category: 'OBSERVACIÓN CIENTÍFICA',
    route: '/laboratory',
    accent: '#8C7CFF',
  },
  {
    id: 'odyssey',
    number: '03',
    title: 'Odyssey',
    description: 'Pilota COSMOS–01 entre los asteroides.',
    category: 'MISIÓN INTERACTIVA',
    route: '/odyssey',
    accent: '#FFB45E',
  },
  {
    id: 'archive',
    number: '04',
    title: 'Archivo',
    description: 'Consulta los registros de la expedición.',
    category: 'REGISTROS DE MISIÓN',
    route: '/archive',
    accent: '#75DFB5',
  },
];

/* =========================================
   RETRATO PLANETARIO
========================================= */

export function Portrait({
  id,
}: {
  id: string;
}) {
  const resource = resourceById(id);

  const [failed, setFailed] =
    useState(false);

  useEffect(() => {
    if (!resource) {
      reportResourceFailure(
        id,
        'unknown-id',
      );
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
        reportResourceFailure(
          resource.id,
          'decode',
        );

        setFailed(true);
      }}
    />
  );
}

/* =========================================
   IDENTIDAD VISUAL
========================================= */

function BrandGlyph() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={local.brandGlyph}
    >
      <View style={local.glyphOuter} />
      <View style={local.glyphOrbit} />
      <View style={local.glyphCore} />
      <View style={local.glyphSatellite} />
    </View>
  );
}

/* =========================================
   ICONOS DE DESTINOS
========================================= */

function DestinationIcon({
  id,
  accent,
}: {
  id: string;
  accent: string;
}) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        local.destinationIcon,
        {
          borderColor: `${accent}30`,
          backgroundColor: `${accent}0C`,
        },
      ]}
    >
      {id === 'explorer' && (
        <>
          <View
            style={[
              local.iconPlanet,
              {
                backgroundColor: `${accent}30`,
                borderColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconOrbit,
              {
                borderColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconSatellite,
              {
                backgroundColor: accent,
              },
            ]}
          />
        </>
      )}

      {id === 'laboratory' && (
        <>
          <View
            style={[
              local.iconScannerFrame,
              {
                borderColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconScannerCircle,
              {
                borderColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconScannerLine,
              {
                backgroundColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconScannerCore,
              {
                backgroundColor: accent,
              },
            ]}
          />
        </>
      )}

      {id === 'odyssey' && (
        <>
          <View
            style={[
              local.iconShip,
              {
                borderBottomColor: accent,
              },
            ]}
          />

          <View
            style={[
              local.iconShipCore,
              {
                backgroundColor: color.void,
              },
            ]}
          />

          <View
            style={[
              local.iconShipFlame,
              {
                backgroundColor: accent,
              },
            ]}
          />
        </>
      )}

      {id === 'archive' && (
        <>
          {[0, 1, 2].map(index => (
            <View
              key={index}
              style={[
                local.iconArchiveLayer,
                {
                  borderColor: accent,
                  top: 13 + index * 7,
                  opacity: 1 - index * 0.2,
                },
              ]}
            />
          ))}
        </>
      )}
    </View>
  );
}

/* =========================================
   TARJETA DE DESTINO
========================================= */

function DestinationCard({
  destination,
  onPress,
}: {
  destination: Destination;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={destination.title}
      accessibilityHint={destination.description}
      onPress={onPress}
      style={({ pressed }) => [
        local.destinationCard,
        pressed && local.destinationPressed,
      ]}
    >
      <DestinationIcon
        id={destination.id}
        accent={destination.accent}
      />

      <View style={local.destinationCopy}>
        <Text
          style={[
            local.destinationCategory,
            {
              color: destination.accent,
            },
          ]}
        >
          {destination.category}
        </Text>

        <Text style={local.destinationTitle}>
          {destination.title}
        </Text>

        <Text style={local.destinationDescription}>
          {destination.description}
        </Text>
      </View>

      <View style={local.destinationRight}>
        <Text style={local.destinationNumber}>
          {destination.number}
        </Text>

        <Text
          style={[
            local.destinationArrow,
            {
              color: destination.accent,
            },
          ]}
        >
          ↗
        </Text>
      </View>
    </Pressable>
  );
}

/* =========================================
   CENTRO DE EXPEDICIÓN
========================================= */

export default function Center() {
  const router = useRouter();

  const isFocused =
    usePathname() === '/';

  return (
    <SafeAreaView
      edges={['top']}
      style={styles.page}
    >
      <SpaceBackground active={isFocused} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={local.content}
      >
        {/* ==================================
            ENCABEZADO
        ================================== */}

        <View style={local.masthead}>
          <View style={local.brandLockup}>
            <BrandGlyph />

            <View style={local.brandCopy}>
              <Text style={local.brand}>
                COSMOS
              </Text>

              <Text style={local.brandSubtitle}>
                MOBILE / DEEP SPACE
              </Text>
            </View>
          </View>

          <View
            accessible
            accessibilityLabel="Sistemas locales disponibles"
            style={local.status}
          >
            <View style={local.statusDot} />

            <Text style={local.statusText}>
              LOCAL
            </Text>
          </View>
        </View>

        {/* ==================================
            PRESENTACIÓN
        ================================== */}

        <View style={local.heading}>
          <View style={local.headingCodeRow}>
            <View style={local.headingLine} />

            <Text style={local.headingCode}>
              EXPEDICIÓN / 001
            </Text>

            <View style={local.headingLineEnd} />
          </View>

          <Text
            accessibilityRole="header"
            accessibilityLabel="Centro de expedición"
            style={local.heroTitle}
          >
            Centro de
            {'\n'}

            <Text style={local.heroAccent}>
              expedición.
            </Text>
          </Text>

          <Text style={local.tagline}>
            BEYOND THE OBSERVABLE.
          </Text>
        </View>

        {/* ==================================
            OBSERVATORIO PRINCIPAL
        ================================== */}

        <View style={local.observatory}>
          <View style={local.observatoryHeader}>
            <View style={local.observatoryLabel}>
              <View style={local.observatoryDot} />

              <Text style={local.observatoryCode}>
                OBSERVATORIO / SOL III
              </Text>
            </View>

            <Text style={local.observatoryIndex}>
              03 / 08
            </Text>
          </View>

          <View style={local.planetStage}>
            <View
              pointerEvents="none"
              style={local.planetHaloOuter}
            />

            <View
              pointerEvents="none"
              style={local.planetHaloInner}
            />

            <View
              pointerEvents="none"
              style={local.horizontalAxis}
            />

            <View
              pointerEvents="none"
              style={local.verticalAxis}
            />

            <OrbitalSystem active={isFocused}>
              <Portrait id="earth" />
            </OrbitalSystem>
          </View>

          <View style={local.planetInformation}>
            <View style={local.planetIdentity}>
              <Text style={local.planetCode}>
                PUNTO DE PARTIDA
              </Text>

              <Text style={local.planetName}>
                Tierra
              </Text>

              <Text style={local.planetDescription}>
                Nuestro hogar en el universo.
              </Text>
            </View>

            <View style={local.planetCoordinates}>
              <Text style={local.coordinateValue}>
                01 AU
              </Text>

              <Text style={local.coordinateLabel}>
                ÓRBITA SOLAR
              </Text>
            </View>
          </View>

          <View style={local.telemetry}>
            <View style={local.telemetryCell}>
              <Text style={local.telemetryLabel}>
                DIÁMETRO MEDIO
              </Text>

              <Text style={local.telemetryValue}>
                12.742
                <Text style={local.telemetryUnit}>
                  {' '}km
                </Text>
              </Text>
            </View>

            <View style={local.telemetryDivider} />

            <View style={local.telemetryCell}>
              <Text style={local.telemetryLabel}>
                CLASIFICACIÓN
              </Text>

              <Text style={local.telemetryValue}>
                Rocoso
              </Text>
            </View>
          </View>
        </View>

        {/* ==================================
            ACCIÓN PRINCIPAL
        ================================== */}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Iniciar exploración"
          onPress={() => router.push('/explorer')}
          style={({ pressed }) => [
            local.primaryAction,
            pressed && local.destinationPressed,
          ]}
        >
          <View style={local.primaryActionIcon}>
            <View style={local.primaryIconRing} />

            <View style={local.primaryIconCore} />
          </View>

          <View style={local.primaryActionCopy}>
            <Text style={local.primaryActionCode}>
              SISTEMAS PREPARADOS
            </Text>

            <Text style={local.primaryActionTitle}>
              Iniciar exploración
            </Text>
          </View>

          <Text style={local.primaryActionArrow}>
            →
          </Text>
        </Pressable>

        {/* ==================================
            EXPERIENCIAS
        ================================== */}

        <View style={local.experiences}>
          <View style={local.sectionHeader}>
            <Text style={local.sectionCode}>
              01 / DESTINOS
            </Text>

            <View style={local.sectionLine} />

            <Text style={local.sectionCount}>
              04
            </Text>
          </View>

          <Text
            accessibilityRole="header"
            style={local.sectionTitle}
          >
            Elige tu expedición.
          </Text>

          <Text style={local.sectionDescription}>
            Cuatro experiencias. Un universo
            por descubrir.
          </Text>

          <View style={local.destinationList}>
            {destinations.map(destination => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onPress={() =>
                  router.push(destination.route)
                }
              />
            ))}
          </View>
        </View>

        {/* ==================================
            ESTADO DE SISTEMAS
        ================================== */}

        <View style={local.systemPanel}>
          <View style={local.systemHeader}>
            <View style={local.systemIndicator} />

            <Text style={local.systemTitle}>
              ESTADO DE LA EXPEDICIÓN
            </Text>
          </View>

          <View style={local.systemRow}>
            <Text style={local.systemLabel}>
              Catálogo científico
            </Text>

            <Text style={local.systemValue}>
              LOCAL
            </Text>
          </View>

          <View style={local.systemRow}>
            <Text style={local.systemLabel}>
              Recursos planetarios
            </Text>

            <Text style={local.systemValue}>
              INTEGRADOS
            </Text>
          </View>

          <View style={local.systemRow}>
            <Text style={local.systemLabel}>
              Conexión requerida
            </Text>

            <Text style={local.systemValue}>
              NO
            </Text>
          </View>
        </View>

        {/* ==================================
            CIERRE
        ================================== */}

        <View style={local.closing}>
          <View style={local.closingLine} />

          <Text style={local.closingCode}>
            COSMOS / MISSION LOG 001
          </Text>

          <Text style={local.closingTitle}>
            El universo comienza
            {'\n'}
            donde termina lo conocido.
          </Text>

          <View style={local.footer}>
            <Text style={local.footerText}>
              BEYOND EARTH
            </Text>

            <Text style={local.footerText}>
              V.0.1.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* =========================================
   ESTILOS
========================================= */

const local = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.pageGutter,
    paddingTop: 14,
    paddingBottom: space.lg,
    gap: 22,
  },

  masthead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  brandCopy: {
    gap: 3,
  },

  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 18,
    letterSpacing: 4,
  },

  brandSubtitle: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  brandGlyph: {
    width: 35,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },

  glyphOuter: {
    position: 'absolute',
    width: 29,
    height: 29,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#537DFF55',
  },

  glyphOrbit: {
    position: 'absolute',
    width: 35,
    height: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.ice,
    transform: [
      { rotate: '-40deg' },
    ],
  },

  glyphCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: color.ice,
  },

  glyphSatellite: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.text,
    right: 4,
    top: 6,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#75DFB52A',
    borderRadius: 7,
    backgroundColor: '#75DFB508',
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
    letterSpacing: 0.8,
  },

  heading: {
    gap: 10,
  },

  headingCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  headingLine: {
    width: 22,
    height: 1,
    backgroundColor: color.ice,
  },

  headingLineEnd: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  headingCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1.5,
  },

  heroTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 40,
    lineHeight: 43,
    letterSpacing: -1.8,
  },

  heroAccent: {
    color: color.ice,
  },

  tagline: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 2,
  },

  observatory: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 20,
    backgroundColor: '#050810',
    overflow: 'hidden',
  },

  observatoryHeader: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#23324988',
  },

  observatoryLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  observatoryDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  observatoryCode: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.7,
  },

  observatoryIndex: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
  },

  planetStage: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    overflow: 'hidden',
  },

  planetHaloOuter: {
    position: 'absolute',
    width: '94%',
    aspectRatio: 1,
    borderRadius: 1000,
    backgroundColor: '#537DFF06',
  },

  planetHaloInner: {
    position: 'absolute',
    width: '74%',
    aspectRatio: 1,
    borderRadius: 1000,
    backgroundColor: '#537DFF0C',
  },

  horizontalAxis: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: '50%',
    height: 1,
    backgroundColor: '#537DFF12',
  },

  verticalAxis: {
    position: 'absolute',
    top: 10,
    bottom: 10,
    left: '50%',
    width: 1,
    backgroundColor: '#537DFF12',
  },

  portraitImage: {
    width: '100%',
    height: '100%',
  },

  portraitFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  planetInformation: {
    paddingHorizontal: 16,
    paddingTop: 5,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },

  planetIdentity: {
    flex: 1,
    gap: 5,
  },

  planetCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1.2,
  },

  planetName: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -1,
  },

  planetDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 18,
  },

  planetCoordinates: {
    alignItems: 'flex-end',
    gap: 6,
  },

  coordinateValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 19,
  },

  coordinateLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.6,
  },

  telemetry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: color.line,
    backgroundColor: '#0A101C',
    gap: 15,
  },

  telemetryCell: {
    flex: 1,
    gap: 7,
  },

  telemetryLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
  },

  telemetryValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 16,
  },

  telemetryUnit: {
    color: color.muted,
    fontSize: 10,
  },

  telemetryDivider: {
    width: 1,
    height: 32,
    backgroundColor: color.line,
  },

  primaryAction: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#537DFF88',
    backgroundColor: '#142840',
  },

  primaryActionIcon: {
    width: 37,
    height: 37,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#81DFFF44',
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryIconRing: {
    position: 'absolute',
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.ice,
  },

  primaryIconCore: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: color.ice,
  },

  primaryActionCopy: {
    flex: 1,
    gap: 5,
  },

  primaryActionCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },

  primaryActionTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 17,
  },

  primaryActionArrow: {
    color: color.ice,
    fontFamily: font.regular,
    fontSize: 26,
  },

  experiences: {
    gap: 13,
    paddingTop: 8,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  sectionCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1.1,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  sectionCount: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 10,
  },

  sectionTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.7,
  },

  sectionDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 21,
  },

  destinationList: {
    gap: 10,
    marginTop: 3,
  },

  destinationCard: {
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    gap: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  destinationPressed: {
    opacity: 0.75,
  },

  destinationIcon: {
    width: 53,
    height: 53,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  destinationCopy: {
    flex: 1,
    gap: 5,
  },

  destinationCategory: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.4,
  },

  destinationTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 19,
    letterSpacing: -0.4,
  },

  destinationDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 17,
  },

  destinationRight: {
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  destinationNumber: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
  },

  destinationArrow: {
    fontSize: 21,
  },

  iconPlanet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
  },

  iconOrbit: {
    position: 'absolute',
    width: 40,
    height: 13,
    borderRadius: 20,
    borderWidth: 1,
    transform: [
      { rotate: '-30deg' },
    ],
  },

  iconSatellite: {
    position: 'absolute',
    top: 11,
    right: 9,
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  iconScannerFrame: {
    width: 30,
    height: 30,
    borderRadius: 6,
    borderWidth: 1,
  },

  iconScannerCircle: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },

  iconScannerLine: {
    position: 'absolute',
    width: 35,
    height: 1,
  },

  iconScannerCore: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  iconShip: {
    width: 0,
    height: 0,
    borderLeftWidth: 13,
    borderRightWidth: 13,
    borderBottomWidth: 28,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -7,
  },

  iconShipCore: {
    position: 'absolute',
    top: 21,
    width: 5,
    height: 9,
    borderRadius: 3,
  },

  iconShipFlame: {
    position: 'absolute',
    bottom: 7,
    width: 3,
    height: 8,
    borderRadius: 3,
  },

  iconArchiveLayer: {
    position: 'absolute',
    width: 28,
    height: 15,
    borderRadius: 3,
    borderWidth: 1,
    transform: [
      { rotate: '-12deg' },
    ],
  },

  systemPanel: {
    padding: 16,
    gap: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#0A101C',
  },

  systemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },

  systemIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  systemTitle: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  systemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  systemLabel: {
    flexShrink: 1,
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },

  systemValue: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  closing: {
    gap: 14,
    paddingTop: 10,
  },

  closingLine: {
    width: 38,
    height: 1,
    backgroundColor: color.ice,
  },

  closingCode: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1.2,
  },

  closingTitle: {
    color: color.text,
    fontFamily: font.medium,
    fontSize: 23,
    lineHeight: 30,
    letterSpacing: -0.5,
  },

  footer: {
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: color.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  footerText: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },
});
