
import { useState } from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  color,
  font,
  layout,
  space,
  typeScale,
} from '../../design/theme';

import {
  findEntry,
  formatMagnitude,
  formatPendingPeriod,
  listByType,
  resolveSource,
} from '../../domain/science';

import type {
  CelestialBody,
  Magnitude,
  Period,
  Rotation,
  Unit,
  VerifiedMagnitude,
} from '../../domain/science';

import { getPlanetPortrait } from '../../assets/portraits';
import { FeaturePage } from '../../ui/FeaturePage';
import { PlanetVisual } from '../explorer/PlanetVisual';

import {
  OrbitalScanner,
  type ScanLayer,
} from './OrbitalScanner';

/* =========================================
   CONFIGURACIÓN
========================================= */

type ScientificValue =
  | Magnitude<Unit>
  | Period
  | Rotation
  | undefined;

type ComparisonMode = 'scale' | 'detail';

const bodies = listByType('body').filter(
  (entry): entry is CelestialBody =>
    entry.type === 'body',
);

const initialPair: [string, string] = [
  'tierra',
  'marte',
];

const bodyTones: Record<string, string> = {
  sol: '#F6A53D',
  mercurio: '#928B83',
  venus: '#D9B580',
  tierra: '#3979B8',
  luna: '#A5A7AD',
  marte: '#BD7050',
  ceres: '#77777B',
  jupiter: '#C4A184',
  saturno: '#D9C398',
  urano: '#8ECBD1',
  neptuno: '#527BBF',
  pluton: '#A99A8D',
};

const metrics = [
  'Radio medio',
  'Masa',
  'Gravedad',
  'Temperatura',
  'Rotación',
  'Período orbital',
];

/* =========================================
   FUNCIONES CIENTÍFICAS
========================================= */

function getDiameter(body: CelestialBody): {
  magnitude: VerifiedMagnitude<'km'>;
  precision: number;
  formula?: string;
} | undefined {
  if (
    'diameter' in body &&
    body.diameter?.status === 'verified'
  ) {
    const precision =
      'original' in body.diameter
        ? body.diameter.original.significantDigits
        : body.radius.status === 'verified' &&
            'original' in body.radius
          ? body.radius.original.significantDigits
          : undefined;

    if (precision === undefined) {
      return undefined;
    }

    return {
      magnitude: body.diameter,
      precision,
      formula:
        'derivation' in body.diameter
          ? body.diameter.derivation.formula
          : undefined,
    };
  }

  if (
    body.radius.status !== 'verified' ||
    body.radius.reading.kind !== 'point' ||
    !('original' in body.radius)
  ) {
    return undefined;
  }

  return {
    magnitude: {
      ...body.radius,
      reading: {
        kind: 'point',
        value: body.radius.reading.value * 2,
      },
      derivation: {
        operation: 'double',
        input: 'radius',
        formula: 'D = 2 × R',
      },
    },
    precision:
      body.radius.original.significantDigits,
    formula: 'D = 2 × R',
  };
}

function valueText(value: ScientificValue) {
  if (!value) {
    return 'Sin dato en el catálogo';
  }

  if (value.status === 'unverified') {
    return `Sin dato verificado · ${value.reason}`;
  }

  if (value.status === 'normalization-pending') {
    return formatPendingPeriod(value);
  }

  return formatMagnitude(value);
}

function readoutFor(
  body: CelestialBody,
  metric: string,
): ScientificValue {
  if (metric === 'Radio medio') {
    return body.radius;
  }

  if (metric === 'Masa') {
    return body.mass;
  }

  if (metric === 'Rotación') {
    return body.rotation;
  }

  if (
    metric === 'Gravedad' &&
    'gravity' in body
  ) {
    return body.gravity;
  }

  if (
    metric === 'Temperatura' &&
    'temperature' in body
  ) {
    return body.temperature;
  }

  if (
    metric === 'Período orbital' &&
    'orbitalPeriod' in body
  ) {
    return body.orbitalPeriod;
  }

  return undefined;
}

function bodyById(id: string): CelestialBody {
  const entry = findEntry(id);

  if (!entry || entry.type !== 'body') {
    throw new Error(
      `Cuerpo de comparación inválido: ${id}`,
    );
  }

  return entry;
}

function isComparable(
  left: ScientificValue,
  right: ScientificValue,
) {
  return (
    left?.status === 'verified' &&
    right?.status === 'verified' &&
    left.unit === right.unit &&
    left.definition === right.definition &&
    left.context === right.context
  );
}

function diameterValue(body: CelestialBody) {
  const diameter = getDiameter(body);

  return diameter?.magnitude.reading.kind === 'point'
    ? diameter.magnitude.reading.value
    : 0;
}

/* =========================================
   RETRATOS PLANETARIOS
========================================= */

function PlanetPortrait({
  id,
  size,
  miniature = false,
}: {
  id: string;
  size: number;
  miniature?: boolean;
}) {
  const [failedId, setFailedId] =
    useState<string>();

  const source = getPlanetPortrait(id);

  const tone = bodyTones[id] ?? '#8494A8';

  if (size <= 0) {
    return null;
  }

  const imageSize =
    id === 'saturno' && !miniature
      ? size * 1.7
      : size;

  const failed = failedId === id;

  return (
    <View
      pointerEvents="none"
      style={[
        local.portraitContainer,
        {
          width: imageSize,
          height: imageSize,
        },
      ]}
    >
      {source && !failed ? (
        <Image
          source={source}
          resizeMode="contain"
          fadeDuration={0}
          style={{
            width: imageSize,
            height: imageSize,
          }}
          onError={() => setFailedId(id)}
        />
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: tone,
            borderWidth: size > 15 ? 1 : 0,
            borderColor: '#FFFFFF33',
          }}
        />
      )}
    </View>
  );
}

/* =========================================
   SELECTOR DE CUERPOS
========================================= */

function BodySelector({
  label,
  selectedId,
  onSelect,
}: {
  label: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const selectedBody = bodies.find(
    body => body.id === selectedId,
  );

  return (
    <View style={local.selectorBlock}>
      <View style={local.selectorHeading}>
        <Text style={local.selectorLabel}>
          {label}
        </Text>

        <Text style={local.selectorCurrent}>
          {selectedBody?.name}
        </Text>
      </View>

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={local.selector}
      >
        {bodies.map(body => {
          const selected =
            body.id === selectedId;

          return (
            <Pressable
              key={body.id}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${body.name}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(body.id)}
              style={({ pressed }) => [
                local.selectorButton,
                selected &&
                  local.selectorButtonSelected,
                pressed &&
                  local.buttonPressed,
              ]}
            >
              <View style={local.selectorPreview}>
                <PlanetPortrait
                  id={body.id}
                  size={43}
                  miniature
                />
              </View>

              <Text
                numberOfLines={1}
                style={[
                  local.selectorText,
                  selected &&
                    local.selectorTextSelected,
                ]}
              >
                {body.name}
              </Text>

              <View
                style={[
                  local.selectorMarker,
                  selected &&
                    local.selectorMarkerActive,
                ]}
              />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

/* =========================================
   MODOS DE COMPARACIÓN
========================================= */

function ComparisonModeSelector({
  mode,
  onChange,
}: {
  mode: ComparisonMode;
  onChange: (mode: ComparisonMode) => void;
}) {
  return (
    <View style={local.modeSelector}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          selected: mode === 'scale',
        }}
        onPress={() => onChange('scale')}
        style={[
          local.modeButton,
          mode === 'scale' &&
            local.modeButtonActive,
        ]}
      >
        <Text
          style={[
            local.modeText,
            mode === 'scale' &&
              local.modeTextActive,
          ]}
        >
          ESCALA REAL
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          selected: mode === 'detail',
        }}
        onPress={() => onChange('detail')}
        style={[
          local.modeButton,
          mode === 'detail' &&
            local.modeButtonActive,
        ]}
      >
        <Text
          style={[
            local.modeText,
            mode === 'detail' &&
              local.modeTextActive,
          ]}
        >
          DETALLE VISUAL
        </Text>
      </Pressable>
    </View>
  );
}

/* =========================================
   COMPARACIÓN CIENTÍFICA
========================================= */

function ComparisonRow({
  label,
  left,
  right,
  leftBody,
  rightBody,
}: {
  label: string;
  left: ScientificValue;
  right: ScientificValue;
  leftBody: CelestialBody;
  rightBody: CelestialBody;
}) {
  const comparable =
    isComparable(left, right);

  const leftSource =
    left && left.status !== 'unverified'
      ? resolveSource(left.references[0])
      : undefined;

  const rightSource =
    right && right.status !== 'unverified'
      ? resolveSource(right.references[0])
      : undefined;

  return (
    <View style={local.metricRow}>
      <View style={local.metricHeading}>
        <Text style={local.metricName}>
          {label.toUpperCase()}
        </Text>

        {comparable && (
          <Text style={local.compatible}>
            COMPARABLE
          </Text>
        )}
      </View>

      <View style={local.metricValues}>
        <View style={local.metricValue}>
          <Text style={local.metricBody}>
            {leftBody.name}
          </Text>

          <Text style={local.metricText}>
            {valueText(left)}
          </Text>

          {leftSource && (
            <Text style={local.metricSource}>
              {leftSource.organization}
            </Text>
          )}
        </View>

        <View style={local.metricDivider} />

        <View style={local.metricValue}>
          <Text style={local.metricBody}>
            {rightBody.name}
          </Text>

          <Text style={local.metricText}>
            {valueText(right)}
          </Text>

          {rightSource && (
            <Text style={local.metricSource}>
              {rightSource.organization}
            </Text>
          )}
        </View>
      </View>

      {!comparable && left && right && (
        <Text style={local.warning}>
          Lecturas conservadas por separado:
          las definiciones o contextos no
          permiten comparación directa.
        </Text>
      )}
    </View>
  );
}

/* =========================================
   OBJETO DE COMPARACIÓN
========================================= */

function Specimen({
  body,
  size,
  fieldSize,
  index,
  mode,
}: {
  body: CelestialBody;
  size: number;
  fieldSize: number;
  index: string;
  mode: ComparisonMode;
}) {
  const diameter = getDiameter(body);

  return (
    <View style={local.specimen}>
      <View style={local.specimenBadge}>
        <View
          style={[
            local.specimenDot,
            {
              backgroundColor:
                bodyTones[body.id] ?? color.ice,
            },
          ]}
        />

        <Text style={local.specimenIndex}>
          OBJETO / {index}
        </Text>
      </View>

      <View
        style={[
          local.specimenField,
          {
            width: fieldSize,
            height: fieldSize,
          },
        ]}
      >
        <View style={local.specimenOrbitOuter} />
        <View style={local.specimenOrbitInner} />

        <View
          style={local.specimenAxisHorizontal}
        />

        <View
          style={local.specimenAxisVertical}
        />

        <PlanetPortrait
          key={body.id}
          id={body.id}
          size={size}
        />
      </View>

      <Text style={local.specimenName}>
        {body.name}
      </Text>

      <Text style={local.specimenDiameter}>
        {diameter
          ? formatMagnitude(
              diameter.magnitude,
              undefined,
              diameter.precision,
            )
          : 'Diámetro no verificado'}
      </Text>

      {diameter?.formula && (
        <Text style={local.formula}>
          {diameter.formula}
        </Text>
      )}

      {mode === 'scale' &&
        size > 0 &&
        size < 5 && (
          <Text style={local.smallBodyNotice}>
            Tamaño inferior a 5 px
          </Text>
        )}
    </View>
  );
}

/* =========================================
   LABORATORIO ORBITAL
========================================= */

export default function Laboratory() {
  const [pair, setPair] =
    useState(initialPair);

  const [comparisonMode, setComparisonMode] =
    useState<ComparisonMode>('scale');

  const [scanActive, setScanActive] =
    useState(false);

  const [scanLayer, setScanLayer] =
    useState<ScanLayer>('grid');

  const [scanTargetId, setScanTargetId] =
    useState('tierra');

  const [interacting, setInteracting] =
    useState(false);

  const [comparisonWidth, setComparisonWidth] =
    useState(0);

  const leftBody = bodyById(pair[0]);
  const rightBody = bodyById(pair[1]);

  const leftDiameter =
    diameterValue(leftBody);

  const rightDiameter =
    diameterValue(rightBody);

  const scaleMax = Math.max(
    leftDiameter,
    rightDiameter,
  );

  const fieldSize = Math.max(
    40,
    Math.min(
      210,
      (comparisonWidth - 38) / 2,
    ),
  );

  const containsSaturn =
    leftBody.id === 'saturno' ||
    rightBody.id === 'saturno';

  const maxDisk = containsSaturn
    ? fieldSize / 1.7
    : fieldSize * 0.92;

  const leftSize =
    comparisonMode === 'detail'
      ? leftBody.id === 'saturno'
        ? fieldSize / 1.7
        : fieldSize * 0.92
      : scaleMax > 0
        ? (leftDiameter / scaleMax) * maxDisk
        : 0;

  const rightSize =
    comparisonMode === 'detail'
      ? rightBody.id === 'saturno'
        ? fieldSize / 1.7
        : fieldSize * 0.92
      : scaleMax > 0
        ? (rightDiameter / scaleMax) * maxDisk
        : 0;

  const ratio =
    leftDiameter > 0 && rightDiameter > 0
      ? rightDiameter / leftDiameter
      : undefined;

  const scanBody = bodyById(scanTargetId);

  function swapBodies() {
    setPair(current => [
      current[1],
      current[0],
    ]);
  }

  function selectScanTarget(id: string) {
    setInteracting(false);
    setScanTargetId(id);
  }

  return (
    <FeaturePage
      scrollEnabled={!interacting}
      code="LABORATORIO / TELEMETRÍA"
      title="Laboratorio orbital"
      intro="Compara mundos y explora sus superficies."
    >
      {/* COMPARADOR PLANETARIO */}

      <View style={local.section}>
        <View style={local.sectionHeader}>
          <Text style={local.sectionCode}>
            01 / ANÁLISIS COMPARATIVO
          </Text>

          <View style={local.sectionLine} />
        </View>

        <Text
          accessibilityRole="header"
          style={local.sectionTitle}
        >
          Comparador planetario
        </Text>

        <Text style={local.description}>
          Selecciona dos cuerpos celestes y
          descubre las diferencias entre sus
          dimensiones y propiedades físicas.
        </Text>

        <BodySelector
          label="PRIMER CUERPO"
          selectedId={pair[0]}
          onSelect={id =>
            setPair(current => [
              id,
              current[1],
            ])
          }
        />

        <BodySelector
          label="SEGUNDO CUERPO"
          selectedId={pair[1]}
          onSelect={id =>
            setPair(current => [
              current[0],
              id,
            ])
          }
        />

        <ComparisonModeSelector
          mode={comparisonMode}
          onChange={setComparisonMode}
        />

        {/* CÁMARA DE COMPARACIÓN */}

        <View
          style={local.comparisonPanel}
          onLayout={event => {
            setComparisonWidth(
              event.nativeEvent.layout.width,
            );
          }}
        >
          <View style={local.panelHeader}>
            <View style={local.panelStatus}>
              <View style={local.activeDot} />

              <Text style={local.panelCode}>
                {comparisonMode === 'scale'
                  ? 'ESCALA COMÚN'
                  : 'INSPECCIÓN VISUAL'}
              </Text>
            </View>

            <Text style={local.panelCode}>
              DIÁMETRO / KM
            </Text>
          </View>

          <View style={local.proportions}>
            <Specimen
              key={`left-${leftBody.id}`}
              body={leftBody}
              size={leftSize}
              fieldSize={fieldSize}
              index="A"
              mode={comparisonMode}
            />

            <View
              style={local.comparisonDivider}
            />

            <Specimen
              key={`right-${rightBody.id}`}
              body={rightBody}
              size={rightSize}
              fieldSize={fieldSize}
              index="B"
              mode={comparisonMode}
            />
          </View>

          <View style={local.ratioPanel}>
            <Text style={local.ratioLabel}>
              RELACIÓN DE DIÁMETROS
            </Text>

            {ratio !== undefined ? (
              <>
                <Text style={local.ratioValue}>
                  {new Intl.NumberFormat('es', {
                    maximumSignificantDigits: 4,
                  }).format(ratio)}
                  {' ×'}
                </Text>

                <Text
                  style={local.ratioDescription}
                >
                  {rightBody.name} / {leftBody.name}
                </Text>
              </>
            ) : (
              <Text style={local.warning}>
                Sin diámetro comparable
              </Text>
            )}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Intercambiar cuerpos"
              onPress={swapBodies}
              style={({ pressed }) => [
                local.swap,
                pressed && local.buttonPressed,
              ]}
            >
              <Text style={local.swapIcon}>
                ⇄
              </Text>

              <Text style={local.swapText}>
                INTERCAMBIAR
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={local.scaleNotice}>
          <Text style={local.instrumentCode}>
            {comparisonMode === 'scale'
              ? 'PROPORCIONES CIENTÍFICAS'
              : 'ESCALA VISUAL INDEPENDIENTE'}
          </Text>

          <Text style={local.caption}>
            {comparisonMode === 'scale'
              ? 'El tamaño asignado a cada retrato es proporcional al diámetro verificado. El encuadre de las imágenes puede introducir diferencias visuales.'
              : 'Los retratos se amplían de manera independiente para facilitar la observación. Este modo no representa tamaños relativos reales.'}
          </Text>

          <Text style={local.caption}>
            Los retratos proceden de COSMOS Web.
            Los anillos de Saturno no forman
            parte de su diámetro científico.
          </Text>
        </View>

        {/* DATOS CIENTÍFICOS */}

        <View style={local.scientificHeader}>
          <Text
            accessibilityRole="header"
            style={local.scientificTitle}
          >
            Datos comparativos
          </Text>

          <Text style={local.panelCode}>
            CATÁLOGO LOCAL
          </Text>
        </View>

        <View style={local.metrics}>
          {metrics.map(metric => (
            <ComparisonRow
              key={metric}
              label={metric}
              left={readoutFor(leftBody, metric)}
              right={readoutFor(rightBody, metric)}
              leftBody={leftBody}
              rightBody={rightBody}
            />
          ))}
        </View>
      </View>

      {/* ESCÁNER ORBITAL */}

      <View style={local.section}>
        <View style={local.sectionHeader}>
          <Text style={local.sectionCode}>
            02 / OBSERVACIÓN ORBITAL
          </Text>

          <View style={local.sectionLine} />
        </View>

        <Text
          accessibilityRole="header"
          style={local.sectionTitle}
        >
          Escáner orbital
        </Text>

        <Text style={local.description}>
          Selecciona un cuerpo celeste y activa
          las capas de observación sobre su
          superficie.
        </Text>

        <BodySelector
          label="OBJETO DE OBSERVACIÓN"
          selectedId={scanTargetId}
          onSelect={selectScanTarget}
        />

        <View style={local.scannerHeader}>
          <View style={local.scannerTarget}>
            <Text style={local.panelCode}>
              OBJETIVO FIJADO
            </Text>

            <Text style={local.scannerName}>
              {scanBody.name}
            </Text>
          </View>

          <View
            style={[
              local.scannerStatus,
              scanActive &&
                local.scannerStatusActive,
            ]}
          >
            <View
              style={[
                local.scannerDot,
                scanActive &&
                  local.scannerDotActive,
              ]}
            />

            <Text
              style={[
                local.scannerStatusText,
                scanActive &&
                  local.scannerTextActive,
              ]}
            >
              {scanActive
                ? 'ESCANEANDO'
                : 'EN ESPERA'}
            </Text>
          </View>
        </View>

        <PlanetVisual
          key={scanBody.id}
          entry={scanBody}
          scanActive={scanActive}
          scanLayer={scanLayer}
          onInteractionChange={setInteracting}
        />

        <OrbitalScanner
          active={scanActive}
          layer={scanLayer}
          onToggle={() =>
            setScanActive(active => !active)
          }
          onLayerChange={setScanLayer}
        />

        <View style={local.instrumentNotice}>
          <Text style={local.instrumentCode}>
            NOTA DEL INSTRUMENTO
          </Text>

          <Text style={local.caption}>
            La intensidad representa la
            apariencia tonal del material visual
            local. Las capas son ilustrativas
            y no constituyen mediciones
            científicas reales.
          </Text>
        </View>
      </View>
    </FeaturePage>
  );
}

/* =========================================
   ESTILOS
========================================= */

const local = StyleSheet.create({
  section: {
    gap: 16,
    paddingTop: space.sm,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  sectionCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  sectionTitle: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.7,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 21,
  },

  selectorBlock: {
    gap: 8,
  },

  selectorHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  selectorLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  selectorCurrent: {
    color: color.ice,
    fontFamily: font.medium,
    fontSize: 13,
  },

  selector: {
    gap: 8,
    paddingVertical: 3,
    paddingRight: 6,
  },

  selectorButton: {
    width: 78,
    minHeight: 99,
    paddingHorizontal: 6,
    paddingVertical: 10,
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectorButtonSelected: {
    borderColor: color.ice,
    backgroundColor: '#102639',
  },

  selectorPreview: {
    width: 54,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectorText: {
    color: color.muted,
    fontFamily: font.medium,
    fontSize: 10,
    textAlign: 'center',
  },

  selectorTextSelected: {
    color: color.ice,
  },

  selectorMarker: {
    width: 10,
    height: 2,
    borderRadius: 2,
    backgroundColor: color.line,
  },

  selectorMarkerActive: {
    width: 18,
    backgroundColor: color.ice,
  },

  portraitContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  modeSelector: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 11,
    backgroundColor: color.deep,
  },

  modeButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  modeButtonActive: {
    backgroundColor: '#102639',
    borderColor: '#81DFFF55',
  },

  modeText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.4,
  },

  modeTextActive: {
    color: color.ice,
  },

  comparisonPanel: {
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#050810',
  },

  panelHeader: {
    minHeight: 43,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },

  panelStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  panelCode: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
  },

  proportions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 22,
    gap: 4,
  },

  comparisonDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: '#23324988',
  },

  specimen: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 9,
  },

  specimenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  specimenDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  specimenIndex: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
  },

  specimenField: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  specimenOrbitOuter: {
    position: 'absolute',
    width: '94%',
    height: '94%',
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#537DFF18',
  },

  specimenOrbitInner: {
    position: 'absolute',
    width: '70%',
    height: '70%',
    borderRadius: 1000,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#537DFF15',
  },

  specimenAxisHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: '#537DFF18',
  },

  specimenAxisVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: '#537DFF18',
  },

  specimenName: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 19,
    textAlign: 'center',
  },

  specimenDiameter: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },

  formula: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 8,
    textAlign: 'center',
  },

  smallBodyNotice: {
    color: color.warning,
    fontFamily: font.mono,
    fontSize: 8,
    lineHeight: 13,
    textAlign: 'center',
  },

  ratioPanel: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: color.line,
    backgroundColor: '#0A101C',
  },

  ratioLabel: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
  },

  ratioValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 38,
    letterSpacing: -1,
  },

  ratioDescription: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: 'center',
  },

  swap: {
    minHeight: layout.minimumTouchTarget,
    marginTop: 6,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  swapIcon: {
    color: color.ice,
    fontSize: 20,
  },

  swapText: {
    color: color.text,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 0.7,
  },

  scaleNotice: {
    padding: 13,
    gap: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  caption: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 19,
  },

  scientificHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 8,
  },

  scientificTitle: {
    color: color.text,
    fontFamily: font.medium,
    fontSize: 19,
  },

  metrics: {
    gap: 9,
  },

  metricRow: {
    padding: 14,
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  metricHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  metricName: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.6,
  },

  compatible: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 8,
  },

  metricValues: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },

  metricValue: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },

  metricDivider: {
    width: 1,
    backgroundColor: color.line,
  },

  metricBody: {
    color: color.muted,
    fontFamily: font.medium,
    fontSize: 11,
  },

  metricText: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: 12,
    lineHeight: 19,
  },

  metricSource: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    lineHeight: 14,
  },

  warning: {
    color: color.warning,
    fontFamily: font.regular,
    fontSize: 10,
    lineHeight: 17,
  },

  scannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },

  scannerTarget: {
    gap: 5,
  },

  scannerName: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 28,
    letterSpacing: -0.7,
  },

  scannerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.deep,
  },

  scannerStatusActive: {
    borderColor: '#81DFFF55',
    backgroundColor: '#102639',
  },

  scannerDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.muted,
  },

  scannerDotActive: {
    backgroundColor: color.ice,
  },

  scannerStatusText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
  },

  scannerTextActive: {
    color: color.ice,
  },

  instrumentNotice: {
    padding: 14,
    gap: 8,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: color.orbit,
    backgroundColor: color.deep,
  },

  instrumentCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },

  buttonPressed: {
    opacity: 0.7,
  },
});
