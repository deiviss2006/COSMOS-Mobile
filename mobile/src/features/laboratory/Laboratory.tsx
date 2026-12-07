import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { color, font, layout, space, styles, typeScale } from '../../design/theme';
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
import { FeaturePage } from '../../ui/FeaturePage';
import { PlanetVisual } from '../explorer/PlanetVisual';
import { OrbitalScanner, ScanOverlay, type ScanLayer } from './OrbitalScanner';

type ScientificValue = Magnitude<Unit> | Period | Rotation | undefined;

const bodies = listByType('body').filter((entry): entry is CelestialBody => entry.type === 'body');
const initialPair: [string, string] = ['tierra', 'marte'];

function getDiameter(body: CelestialBody): {
  magnitude: VerifiedMagnitude<'km'>;
  precision: number;
  formula?: string;
} | undefined {
  if ('diameter' in body && body.diameter?.status === 'verified') {
    const precision = 'original' in body.diameter
      ? body.diameter.original.significantDigits
      : body.radius.status === 'verified' && 'original' in body.radius
        ? body.radius.original.significantDigits
        : undefined;
    if (precision === undefined) return undefined;
    return {
      magnitude: body.diameter,
      precision,
      formula: 'derivation' in body.diameter ? body.diameter.derivation.formula : undefined,
    };
  }
  if (
    body.radius.status !== 'verified'
    || body.radius.reading.kind !== 'point'
    || !('original' in body.radius)
  ) {
    return undefined;
  }
  return {
    magnitude: {
      ...body.radius,
      reading: { kind: 'point', value: body.radius.reading.value * 2 },
      derivation: {
        operation: 'double',
        input: 'radius',
        formula: 'D = 2 × R',
      },
    },
    precision: body.radius.original.significantDigits,
    formula: 'D = 2 × R',
  };
}

function valueText(value: ScientificValue) {
  if (!value) return 'Sin dato en el catálogo';
  if (value.status === 'unverified') return `Sin dato verificado · ${value.reason}`;
  if (value.status === 'normalization-pending') return formatPendingPeriod(value);
  return formatMagnitude(value);
}

function readoutFor(body: CelestialBody, metric: string): ScientificValue {
  if (metric === 'Radio medio') return body.radius;
  if (metric === 'Masa') return body.mass;
  if (metric === 'Rotación') return body.rotation;
  if (metric === 'Gravedad' && 'gravity' in body) return body.gravity;
  if (metric === 'Temperatura' && 'temperature' in body) return body.temperature;
  if (metric === 'Período orbital' && 'orbitalPeriod' in body) return body.orbitalPeriod;
  return undefined;
}

const metrics = ['Radio medio', 'Masa', 'Gravedad', 'Temperatura', 'Rotación', 'Período orbital'];

function bodyById(id: string): CelestialBody {
  const entry = findEntry(id);
  if (!entry || entry.type !== 'body') throw new Error(`Cuerpo de comparación inválido: ${id}`);
  return entry;
}

function isComparable(left: ScientificValue, right: ScientificValue) {
  return left?.status === 'verified'
    && right?.status === 'verified'
    && left.unit === right.unit
    && left.definition === right.definition
    && left.context === right.context;
}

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
  const comparable = isComparable(left, right);
  const leftSource = left && left.status !== 'unverified'
    ? resolveSource(left.references[0])
    : undefined;
  const rightSource = right && right.status !== 'unverified'
    ? resolveSource(right.references[0])
    : undefined;

  return (
    <View style={local.metricRow}>
      <Text style={local.metricName}>{label.toUpperCase()}</Text>
      <View style={local.metricValues}>
        <View style={local.metricValue}>
          <Text style={local.metricBody}>{leftBody.name}</Text>
          <Text style={local.metricText}>{valueText(left)}</Text>
          {leftSource && <Text style={styles.codeMuted}>{leftSource.organization}</Text>}
        </View>
        <View style={local.metricValue}>
          <Text style={local.metricBody}>{rightBody.name}</Text>
          <Text style={local.metricText}>{valueText(right)}</Text>
          {rightSource && <Text style={styles.codeMuted}>{rightSource.organization}</Text>}
        </View>
      </View>
      {!comparable && left && right && (
        <Text style={local.warning}>
          Lecturas conservadas por separado: las definiciones o contextos no permiten comparación directa.
        </Text>
      )}
    </View>
  );
}

function BodySelector({
  label,
  selectedId,
  onSelect,
}: {
  label: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={local.selectorBlock}>
      <Text style={styles.code}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={local.selector}>
        {bodies.map(body => {
          const selected = body.id === selectedId;
          return (
            <Pressable
              key={body.id}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${body.name}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(body.id)}
              style={[local.selectorButton, selected && local.selectorButtonSelected]}
            >
              <Text style={[local.selectorText, selected && local.selectorTextSelected]}>
                {body.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Specimen({ body, size }: { body: CelestialBody; size: number }) {
  const diameter = getDiameter(body);
  return (
    <View style={local.specimen}>
      <View style={local.specimenField}>
        <View style={[local.specimenBody, { width: size, height: size, borderRadius: size / 2 }]} />
        {body.id === 'saturno' && <View style={local.specimenRing} />}
      </View>
      <Text style={local.specimenName}>{body.name.toUpperCase()}</Text>
      <Text style={local.specimenDiameter}>
        {diameter
          ? formatMagnitude(diameter.magnitude, undefined, diameter.precision)
          : 'Diámetro no verificado'}
      </Text>
      {diameter?.formula && <Text style={local.formula}>{diameter.formula}</Text>}
    </View>
  );
}

export default function Laboratory() {
  const [pair, setPair] = useState(initialPair);
  const [scanActive, setScanActive] = useState(false);
  const [scanLayer, setScanLayer] = useState<ScanLayer>('grid');
  const [scanTargetId, setScanTargetId] = useState('tierra');
  const leftBody = bodyById(pair[0]);
  const rightBody = bodyById(pair[1]);
  const leftDiameter = getDiameter(leftBody);
  const rightDiameter = getDiameter(rightBody);
  const scaleMax = Math.max(leftDiameter?.magnitude.reading.kind === 'point' ? leftDiameter.magnitude.reading.value : 0,
    rightDiameter?.magnitude.reading.kind === 'point' ? rightDiameter.magnitude.reading.value : 0);
  const leftSize = leftDiameter?.magnitude.reading.kind === 'point' && scaleMax > 0
    ? (leftDiameter.magnitude.reading.value / scaleMax) * 148
    : 0;
  const rightSize = rightDiameter?.magnitude.reading.kind === 'point' && scaleMax > 0
    ? (rightDiameter.magnitude.reading.value / scaleMax) * 148
    : 0;
  const scanEntry = findEntry(scanTargetId);
  const scanBody = scanEntry?.type === 'body' ? scanEntry : findEntry('tierra');
  if (!scanBody || scanBody.type !== 'body') throw new Error('El cuerpo predeterminado del escáner no existe.');

  return (
    <FeaturePage
      code="LABORATORIO / TELEMETRÍA"
      title="Laboratorio orbital"
      intro="Compara magnitudes compatibles y activa capas de observación ilustrativas."
    >
      <View style={local.section}>
        <View style={local.sectionHeading}>
          <Text style={styles.code}>01 / COMPARADOR PLANETARIO</Text>
          <Text style={styles.codeMuted}>ESCALA COMÚN</Text>
        </View>
        <BodySelector
          label="PRIMER CUERPO"
          selectedId={pair[0]}
          onSelect={id => setPair([id, pair[1]])}
        />
        <BodySelector
          label="SEGUNDO CUERPO"
          selectedId={pair[1]}
          onSelect={id => setPair([pair[0], id])}
        />
        <View style={local.proportions}>
          <Specimen body={leftBody} size={leftSize} />
          <View style={local.ratio}>
            <Text style={styles.code}>RELACIÓN</Text>
            {leftDiameter?.magnitude.reading.kind === 'point'
              && rightDiameter?.magnitude.reading.kind === 'point' ? (
              <Text style={local.ratioValue}>
                {new Intl.NumberFormat('es', { maximumSignificantDigits: 4 })
                  .format(rightDiameter.magnitude.reading.value / leftDiameter.magnitude.reading.value)}×
              </Text>
            ) : (
              <Text style={local.warning}>Sin diámetro comparable</Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Intercambiar cuerpos"
              onPress={() => setPair([pair[1], pair[0]])}
              style={local.swap}
            >
              <Text style={local.swapText}>⇄ INTERCAMBIAR</Text>
            </Pressable>
          </View>
          <Specimen body={rightBody} size={rightSize} />
        </View>
        <Text style={local.caption}>
          Los diámetros verificados usan una escala común. El anillo de Saturno es ilustrativo y no altera su diámetro.
        </Text>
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

      <View style={local.section}>
        <View style={local.sectionHeading}>
          <Text style={styles.code}>02 / ESCÁNER ORBITAL</Text>
          <Text style={styles.codeMuted}>CAPAS ILUSTRATIVAS</Text>
        </View>
        <BodySelector
          label="OBJETO DE OBSERVACIÓN"
          selectedId={scanTargetId}
          onSelect={id => {
            setScanTargetId(id);
          }}
        />
        <View style={local.scanStage}>
          <PlanetVisual entry={scanBody} />
          <ScanOverlay active={scanActive} layer={scanLayer} />
        </View>
        <OrbitalScanner
          active={scanActive}
          layer={scanLayer}
          onToggle={() => setScanActive(active => !active)}
          onLayerChange={setScanLayer}
        />
        <Text style={local.caption}>
          La intensidad representa apariencia tonal del material visual local; no es una medición del instrumento.
        </Text>
      </View>
    </FeaturePage>
  );
}

const local = StyleSheet.create({
  section: {
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  selectorBlock: {
    gap: space.xs,
  },
  selector: {
    gap: 6,
    paddingVertical: 3,
  },
  selectorButton: {
    minHeight: layout.minimumTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
  selectorButtonSelected: {
    borderBottomWidth: 2,
    borderBottomColor: color.ice,
  },
  selectorText: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
  },
  selectorTextSelected: {
    color: color.ice,
  },
  proportions: {
    minHeight: 180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#34425988',
    backgroundColor: '#07101D',
    paddingVertical: space.md,
  },
  specimen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  specimenField: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specimenBody: {
    backgroundColor: '#63D8FF',
    borderWidth: 1,
    borderColor: '#D5F6FF',
    shadowColor: color.ice,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 5,
  },
  specimenRing: {
    position: 'absolute',
    width: 140,
    height: 38,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: '#D5B77EAA',
    transform: [{ rotate: '-18deg' }],
  },
  specimenName: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: typeScale.micro,
    letterSpacing: 0.7,
  },
  specimenDiameter: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    textAlign: 'center',
  },
  formula: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 8,
  },
  ratio: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  ratioValue: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 22,
  },
  swap: {
    minHeight: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    textAlign: 'center',
  },
  caption: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
    lineHeight: 18,
  },
  metricRow: {
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#34425988',
    paddingVertical: 10,
  },
  metricName: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.6,
  },
  metricValues: {
    flexDirection: 'row',
    gap: space.md,
  },
  metricValue: {
    flex: 1,
    gap: 4,
  },
  metricBody: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
  },
  metricText: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
  },
  warning: {
    color: color.warning,
    fontFamily: font.regular,
    fontSize: typeScale.micro,
    lineHeight: 17,
  },
  scanStage: {
    position: 'relative',
  },
});
