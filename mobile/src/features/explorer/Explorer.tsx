import { useState } from 'react';
import { Text, View } from 'react-native';

import { color, font, space, styles, typeScale } from '../../design/theme';
import { findEntry, formatMagnitude, formatPendingPeriod, listEntries, resolveSource } from '../../domain/science';
import type { CatalogEntry, Magnitude, Period, Rotation, Unit } from '../../domain/science';
import { FeaturePage } from '../../ui/FeaturePage';
import { InstrumentFrame } from '../../ui/InstrumentFrame';
import { OrbitalChart } from './OrbitalChart';
import { PlanetVisual } from './PlanetVisual';

type ScientificValue = Magnitude<Unit> | Period | Rotation | undefined;

const entries = listEntries();

function valueText(value: ScientificValue, inputPrecision?: number) {
  if (!value) return 'Sin dato en el catálogo';
  if (value.status === 'unverified') return `Sin dato verificado · ${value.reason}`;
  if (value.status === 'normalization-pending') return formatPendingPeriod(value);
  if ('derivation' in value && inputPrecision === undefined) {
    return 'Precisión de entrada derivada no disponible';
  }
  return formatMagnitude(value, undefined, inputPrecision);
}

function firstSource(value: ScientificValue) {
  if (!value || value.status === 'unverified') return undefined;
  return resolveSource(value.references[0]);
}

function readingsFor(entry: CatalogEntry): {
  label: string;
  value: ScientificValue;
  inputPrecision?: number;
}[] {
  if (entry.type === 'region') return [];
  const rows: { label: string; value: ScientificValue; inputPrecision?: number }[] = [
    { label: 'Radio medio', value: entry.radius },
    { label: 'Masa', value: entry.mass },
    { label: 'Rotación sideral', value: entry.rotation },
  ];
  if ('diameter' in entry) {
    const inputPrecision = entry.radius.status === 'verified' && 'original' in entry.radius
      ? entry.radius.original.significantDigits
      : undefined;
    rows.push({ label: 'Diámetro medio', value: entry.diameter, inputPrecision });
  }
  if ('gravity' in entry) rows.push({ label: 'Gravedad', value: entry.gravity });
  if ('temperature' in entry) rows.push({ label: 'Temperatura', value: entry.temperature });
  if ('semimajorAxis' in entry) rows.push({ label: 'Semieje mayor', value: entry.semimajorAxis });
  if ('orbitalPeriod' in entry) rows.push({ label: 'Período orbital', value: entry.orbitalPeriod });
  return rows;
}

function ScientificReadout({ entry }: { entry: CatalogEntry }) {
  const rows = readingsFor(entry);

  if (entry.type === 'region') {
    const facts = [
      { label: 'UBICACIÓN', fact: entry.location },
      { label: 'POBLACIÓN', fact: entry.population },
    ];
    return (
      <View style={{ gap: space.md }}>
        {facts.map(({ label, fact }) => (
          <View key={label} style={styles.section}>
            <Text style={styles.code}>{label}</Text>
            <Text style={styles.body}>{fact.text}</Text>
            <Text style={styles.codeMuted}>
              {resolveSource(fact.references[0])?.organization ?? 'Fuente no disponible'}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View>
      {rows.map(row => {
        const source = firstSource(row.value);
        return (
          <View key={row.label} style={local.readout}>
            <Text style={local.readoutLabel}>{row.label.toUpperCase()}</Text>
            <View style={local.valueColumn}>
              <Text style={local.readoutValue}>{valueText(row.value, row.inputPrecision)}</Text>
              {row.value && 'definition' in row.value && (
                <Text style={styles.body}>{row.value.definition}</Text>
              )}
              {source && (
                <Text style={styles.codeMuted}>{source.organization} · {source.title}</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export default function Explorer() {
  const [selectedId, setSelectedId] = useState('tierra');
  const selected = findEntry(selectedId) ?? entries[0];

  return (
    <FeaturePage
      code="CARTA CELESTE / SOL III"
      title="Explorador"
      intro="Selecciona una órbita y abre la ficha del cuerpo. La carta es ilustrativa; los valores científicos conservan su fuente."
    >
      <InstrumentFrame label="SISTEMA SOLAR / CARTA ORBITAL">
        <OrbitalChart
          entries={entries}
          selectedId={selected.id}
          onSelect={setSelectedId}
        />
      </InstrumentFrame>

      <View style={local.selectedHeader}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={styles.code}>DESTINO / {selected.id.toUpperCase()}</Text>
          <Text accessibilityRole="header" style={styles.title}>{selected.name}</Text>
          <Text style={styles.body}>{selected.description.text}</Text>
        </View>
        <Text style={local.classification}>
          {selected.classification.toUpperCase().replaceAll('-', ' ')}
        </Text>
      </View>

      <PlanetVisual entry={selected} />

      {selected.type === 'region' && (
        <Text style={local.note}>
          Región representada con una densidad orbital ilustrativa; no está a escala.
        </Text>
      )}

      <View style={local.readoutHeading}>
        <Text style={styles.code}>LECTURAS / DATOS LOCALES</Text>
        <Text style={styles.codeMuted}>FUENTES CONSERVADAS</Text>
      </View>
      <ScientificReadout entry={selected} />
      <Text style={local.note}>
        Las referencias se guardan en la aplicación. Abrir la fuente original requiere conexión.
      </Text>
    </FeaturePage>
  );
}

const local = {
  selectedHeader: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: space.md,
    paddingTop: space.sm,
  },
  classification: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.7,
    maxWidth: 105,
    textAlign: 'right' as const,
    paddingTop: 4,
  },
  readoutHeading: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    flexWrap: 'wrap' as const,
    gap: space.xs,
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: space.md,
  },
  readout: {
    minHeight: 60,
    flexDirection: 'row' as const,
    gap: space.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#34425988',
  },
  readoutLabel: {
    width: 104,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: typeScale.micro,
    letterSpacing: 0.5,
    paddingTop: 2,
  },
  valueColumn: {
    flex: 1,
    gap: 4,
  },
  readoutValue: {
    color: color.text,
    fontFamily: font.monoMedium,
    fontSize: typeScale.label,
    lineHeight: 19,
  },
  note: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
    lineHeight: 19,
    marginTop: space.xs,
  },
};
