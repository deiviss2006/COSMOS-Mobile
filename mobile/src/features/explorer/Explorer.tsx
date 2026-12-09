
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  color,
  font,
  space,
  styles,
  typeScale,
} from '../../design/theme';

import {
  findEntry,
  formatMagnitude,
  formatPendingPeriod,
  listEntries,
  resolveSource,
} from '../../domain/science';

import type {
  CatalogEntry,
  Magnitude,
  Period,
  Rotation,
  Unit,
} from '../../domain/science';

import { FeaturePage } from '../../ui/FeaturePage';
import { InstrumentFrame } from '../../ui/InstrumentFrame';

import { OrbitalChart } from './OrbitalChart';
import { PlanetVisual } from './PlanetVisual';

type ScientificValue =
  | Magnitude<Unit>
  | Period
  | Rotation
  | undefined;

const entries = listEntries();

function valueText(
  value: ScientificValue,
  inputPrecision?: number,
) {
  if (!value) {
    return 'Sin dato en el catálogo';
  }

  if (value.status === 'unverified') {
    return `Sin dato verificado · ${value.reason}`;
  }

  if (value.status === 'normalization-pending') {
    return formatPendingPeriod(value);
  }

  if (
    'derivation' in value &&
    inputPrecision === undefined
  ) {
    return 'Precisión de entrada derivada no disponible';
  }

  return formatMagnitude(
    value,
    undefined,
    inputPrecision,
  );
}

function firstSource(value: ScientificValue) {
  if (!value || value.status === 'unverified') {
    return undefined;
  }

  return resolveSource(value.references[0]);
}

function readingsFor(entry: CatalogEntry): {
  label: string;
  value: ScientificValue;
  inputPrecision?: number;
}[] {
  if (entry.type === 'region') {
    return [];
  }

  const rows: {
    label: string;
    value: ScientificValue;
    inputPrecision?: number;
  }[] = [
    {
      label: 'Radio medio',
      value: entry.radius,
    },
    {
      label: 'Masa',
      value: entry.mass,
    },
    {
      label: 'Rotación sideral',
      value: entry.rotation,
    },
  ];

  if ('diameter' in entry) {
    const inputPrecision =
      entry.radius.status === 'verified' &&
      'original' in entry.radius
        ? entry.radius.original.significantDigits
        : undefined;

    rows.push({
      label: 'Diámetro medio',
      value: entry.diameter,
      inputPrecision,
    });
  }

  if ('gravity' in entry) {
    rows.push({
      label: 'Gravedad',
      value: entry.gravity,
    });
  }

  if ('temperature' in entry) {
    rows.push({
      label: 'Temperatura',
      value: entry.temperature,
    });
  }

  if ('semimajorAxis' in entry) {
    rows.push({
      label: 'Semieje mayor',
      value: entry.semimajorAxis,
    });
  }

  if ('orbitalPeriod' in entry) {
    rows.push({
      label: 'Período orbital',
      value: entry.orbitalPeriod,
    });
  }

  return rows;
}

function ScientificReadout({
  entry,
}: {
  entry: CatalogEntry;
}) {
  const rows = readingsFor(entry);

  if (entry.type === 'region') {
    const facts = [
      {
        label: 'UBICACIÓN',
        fact: entry.location,
      },
      {
        label: 'POBLACIÓN',
        fact: entry.population,
      },
    ];

    return (
      <View style={local.factsContainer}>
        {facts.map(({ label, fact }) => (
          <View
            key={label}
            style={local.factCard}
          >
            <Text style={local.factLabel}>
              {label}
            </Text>

            <Text style={styles.body}>
              {fact.text}
            </Text>

            <Text style={local.source}>
              {resolveSource(fact.references[0])
                ?.organization ??
                'Fuente no disponible'}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={local.readingsContainer}>
      {rows.map(row => {
        const source = firstSource(row.value);

        return (
          <View
            key={row.label}
            style={local.readout}
          >
            <View style={local.readoutHeader}>
              <View style={local.readoutDot} />

              <Text style={local.readoutLabel}>
                {row.label.toUpperCase()}
              </Text>
            </View>

            <Text style={local.readoutValue}>
              {valueText(
                row.value,
                row.inputPrecision,
              )}
            </Text>

            {row.value &&
              'definition' in row.value && (
                <Text style={local.definition}>
                  {row.value.definition}
                </Text>
              )}

            {source && (
              <Text style={local.source}>
                {source.organization} · {source.title}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function Explorer() {
  const [interacting, setInteracting] =
    useState(false);

  const [selectedId, setSelectedId] =
    useState('tierra');

  const selected =
    findEntry(selectedId) ?? entries[0];

  const selectedIndex = entries.findIndex(
    entry => entry.id === selected.id,
  );

  const destinationNumber = String(
    selectedIndex + 1,
  ).padStart(2, '0');

  function selectDestination(id: string) {
    setInteracting(false);
    setSelectedId(id);
  }

  return (
    <FeaturePage
      scrollEnabled={!interacting}
      code="CARTA CELESTE / SOL III"
      title="Explorador"
      intro="Descubre los cuerpos del sistema solar."
    >
      {/* Carta orbital */}

      <InstrumentFrame label="SISTEMA SOLAR / CARTA ORBITAL">
        <OrbitalChart
          entries={entries}
          selectedId={selected.id}
          onSelect={selectDestination}
        />
      </InstrumentFrame>

      <Text style={local.chartNote}>
        Carta ilustrativa · Distancias no representadas
        a escala.
      </Text>

      {/* Destino seleccionado */}

      <View style={local.destination}>
        <View style={local.destinationTop}>
          <View style={local.destinationIndicator}>
            <View style={local.activeDot} />

            <Text style={local.destinationCode}>
              DESTINO / {destinationNumber}
            </Text>
          </View>

          <Text style={local.destinationCount}>
            {destinationNumber} /{' '}
            {String(entries.length).padStart(2, '0')}
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          style={local.planetName}
        >
          {selected.name}
        </Text>

        <View style={local.classificationContainer}>
          <View style={local.classificationLine} />

          <Text style={local.classification}>
            {selected.classification
              .toUpperCase()
              .replaceAll('-', ' ')}
          </Text>
        </View>
      </View>

      {/* Visualización planetaria */}

      <PlanetVisual
        key={selected.id}
        entry={selected}
        onInteractionChange={setInteracting}
      />

      {/* Descripción del destino */}

      <View style={local.descriptionContainer}>
        <View style={local.sectionHeader}>
          <Text style={local.sectionCode}>
            01 / PERFIL
          </Text>

          <View style={local.sectionLine} />
        </View>

        <Text
          accessibilityRole="header"
          style={local.sectionTitle}
        >
          Sobre {selected.name}
        </Text>

        <Text style={local.description}>
          {selected.description.text}
        </Text>

        {selected.type === 'region' && (
          <Text style={local.note}>
            Región representada con una densidad
            orbital ilustrativa; no está a escala.
          </Text>
        )}
      </View>

      {/* Información científica */}

      <View style={local.scienceSection}>
        <View style={local.sectionHeader}>
          <Text style={local.sectionCode}>
            02 / TELEMETRÍA
          </Text>

          <View style={local.sectionLine} />
        </View>

        <View style={local.scienceHeading}>
          <Text
            accessibilityRole="header"
            style={local.sectionTitle}
          >
            Datos científicos
          </Text>

          <View style={local.localIndicator}>
            <View style={local.localDot} />

            <Text style={local.localText}>
              LOCAL
            </Text>
          </View>
        </View>

        <ScientificReadout entry={selected} />

        <View style={local.sourceNotice}>
          <Text style={local.sourceNoticeTitle}>
            FUENTES CONSERVADAS
          </Text>

          <Text style={local.note}>
            Las referencias se guardan en la
            aplicación. Abrir la fuente original
            requiere conexión.
          </Text>
        </View>
      </View>
    </FeaturePage>
  );
}

const local = StyleSheet.create({
  chartNote: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    lineHeight: 15,
    marginTop: -10,
  },

  destination: {
    gap: 8,
    paddingTop: space.sm,
  },

  destinationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  destinationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  destinationCode: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1.2,
  },

  destinationCount: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
  },

  planetName: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.8,
  },

  classificationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  classificationLine: {
    width: 20,
    height: 1,
    backgroundColor: color.ice,
  },

  classification: {
    flexShrink: 1,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1.1,
  },

  descriptionContainer: {
    gap: 12,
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
    fontSize: 10,
    letterSpacing: 1.1,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: color.line,
  },

  sectionTitle: {
    flexShrink: 1,
    color: color.text,
    fontFamily: font.bold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.6,
  },

  description: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 23,
  },

  scienceSection: {
    gap: 16,
    paddingTop: space.sm,
  },

  scienceHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  localIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  localDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  localText: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },

  readingsContainer: {
    gap: 10,
  },

  readout: {
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    backgroundColor: color.glass,
  },

  readoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  readoutDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.ice,
  },

  readoutLabel: {
    flexShrink: 1,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.8,
  },

  readoutValue: {
    color: color.text,
    fontFamily: font.medium,
    fontSize: 20,
    lineHeight: 27,
  },

  definition: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
  },

  source: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    lineHeight: 15,
  },

  factsContainer: {
    gap: 12,
  },

  factCard: {
    padding: 16,
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.glass,
  },

  factLabel: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
  },

  sourceNotice: {
    gap: 8,
    padding: 14,
    borderLeftWidth: 2,
    borderLeftColor: color.orbit,
    backgroundColor: color.deep,
    borderRadius: 6,
  },

  sourceNoticeTitle: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 0.8,
  },

  note: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
  },
});
