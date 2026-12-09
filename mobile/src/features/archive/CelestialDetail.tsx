import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { color, font } from "../../design/theme";

import { resolveSource } from "../../domain/science/catalog";

import type {
  CatalogEntry,
  Magnitude,
  Period,
  Reference,
  Reading,
  SourcedText,
  Unit,
} from "../../domain/science/types";

import { CelestialPortrait } from "./CelestialCard";

import {
  CLASSIFICATION_LABELS,
  CLASSIFICATION_COLORS,
} from "./ArchiveFilters";

type ScientificMeasurement = Magnitude<Unit> | Period;

type Metric = {
  label: string;
  measurement: ScientificMeasurement;
};

function formatNumber(value: number) {
  if (
    Math.abs(value) >= 1e12 ||
    (Math.abs(value) < 0.001 && value !== 0)
  ) {
    return value.toExponential(3);
  }

  return value.toLocaleString("es-CO", {
    maximumFractionDigits: 3,
  });
}

function formatReading(reading: Reading) {
  if (reading.kind === "point") {
    return formatNumber(reading.value);
  }

  return (
    formatNumber(reading.lower) +
    " – " +
    formatNumber(reading.upper)
  );
}

function getMetrics(entry: CatalogEntry): Metric[] {
  const metrics: Metric[] = [];

  function add(
    label: string,
    measurement?: ScientificMeasurement,
  ) {
    if (measurement) {
      metrics.push({ label, measurement });
    }
  }

  if (entry.type === "region") {
    add("Extensión", entry.extent);
    return metrics;
  }

  add("Radio", entry.radius);
  add("Diámetro", entry.diameter);
  add("Masa", entry.mass);

  if ("gravity" in entry) {
    add("Gravedad", entry.gravity);
  }

  if ("temperature" in entry) {
    add("Temperatura", entry.temperature);
  }

  if ("semimajorAxis" in entry) {
    add("Semieje mayor", entry.semimajorAxis);
  }

  if ("orbitalPeriod" in entry) {
    add("Período orbital", entry.orbitalPeriod);
  }

  add("Rotación", entry.rotation);

  if ("obliquity" in entry) {
    add("Oblicuidad", entry.obliquity);
  }

  return metrics;
}

function getSections(entry: CatalogEntry) {
  const sections: {
    title: string;
    content: SourcedText;
  }[] = [];

  if (entry.type === "region") {
    sections.push(
      {
        title: "Localización",
        content: entry.location,
      },
      {
        title: "Población",
        content: entry.population,
      },
    );
  } else {
    if (entry.composition) {
      sections.push({
        title: "Composición",
        content: entry.composition,
      });
    }

    if (entry.atmosphere) {
      sections.push({
        title: "Atmósfera",
        content: entry.atmosphere,
      });
    }
  }

  return sections;
}

function getReferences(
  entry: CatalogEntry,
  metrics: Metric[],
  sections: ReturnType<typeof getSections>,
) {
  const references: Reference[] = [
    ...entry.description.references,
  ];

  sections.forEach(section => {
    references.push(...section.content.references);
  });

  metrics.forEach(({ measurement }) => {
    if (measurement.status === "unverified") {
      references.push(...measurement.reviewed);
    } else {
      references.push(...measurement.references);
    }
  });

  return Array.from(
    new Map(
      references.map(reference => [
        reference.sourceId,
        reference,
      ]),
    ).values(),
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const { measurement } = metric;

  const verified = measurement.status === "verified";

  const pending =
    measurement.status === "normalization-pending";

  let value = "No verificado";

  if (measurement.status === "verified") {
    value =
      (measurement.approximate ? "≈ " : "") +
      formatReading(measurement.reading) +
      " " +
      measurement.unit;
  } else if (
    measurement.status === "normalization-pending"
  ) {
    value =
      formatReading(measurement.original.reading) +
      " " +
      measurement.original.unit;
  }

  return (
    <View style={styles.metric}>
      <Text style={styles.micro}>
        {metric.label.toUpperCase()}
      </Text>

      <Text style={styles.metricValue}>
        {value}
      </Text>

      <Text
        style={[
          styles.metricStatus,
          {
            color: verified
              ? color.success
              : color.warning,
          },
        ]}
      >
        {verified
          ? "✓ VERIFICADO"
          : pending
            ? "NORMALIZACIÓN PENDIENTE"
            : "SIN VERIFICAR"}
      </Text>

      <Text style={styles.metricContext}>
        {measurement.status === "verified"
          ? measurement.definition
          : measurement.reason}
      </Text>
    </View>
  );
}

type Props = {
  entry: CatalogEntry | null;
  onClose: () => void;
};

export default function CelestialDetail({
  entry,
  onClose,
}: Props) {
  if (!entry) {
    return null;
  }

  const metrics = getMetrics(entry);
  const sections = getSections(entry);

  const references = getReferences(
    entry,
    metrics,
    sections,
  );

  const tone =
    CLASSIFICATION_COLORS[entry.classification];

  return (
    <Modal
      visible
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.micro}>
              COSMOS / ARCHIVO
            </Text>

            <Text style={styles.headerTitle}>
              Ficha científica
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar ficha científica"
            onPress={onClose}
            style={styles.close}
          >
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.hero}>
            <CelestialPortrait
              entry={entry}
              featured
            />

            <View style={styles.heroContent}>
              <Text
                style={[
                  styles.classification,
                  { color: tone },
                ]}
              >
                {CLASSIFICATION_LABELS[entry.classification]}
              </Text>

              <Text style={styles.title}>
                {entry.name}
              </Text>

              <Text style={styles.description}>
                {entry.description.text}
              </Text>
            </View>
          </View>

          {metrics.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>
                Parámetros científicos
              </Text>

              <View style={styles.grid}>
                {metrics.map(metric => (
                  <MetricCard
                    key={metric.label}
                    metric={metric}
                  />
                ))}
              </View>
            </>
          )}

          {sections.map(section => (
            <View
              key={section.title}
              style={styles.panel}
            >
              <Text style={styles.sectionTitle}>
                {section.title}
              </Text>

              <Text style={styles.description}>
                {section.content.text}
              </Text>
            </View>
          ))}

          <Text style={styles.sectionTitle}>
            Referencias científicas
          </Text>

          {references.map(reference => {
            const source = resolveSource(reference);

            if (!source) return null;

            return (
              <Pressable
                key={reference.sourceId}
                accessibilityRole="link"
                accessibilityLabel={
                  `Consultar ${source.title}`
                }
                onPress={() => {
                  void Linking.openURL(source.url)
                    .catch(() => undefined);
                }}
                style={styles.source}
              >
                <View style={styles.sourceContent}>
                  <Text style={styles.organization}>
                    {source.organization}
                  </Text>

                  <Text style={styles.sourceTitle}>
                    {source.title}
                  </Text>

                  <Text style={styles.micro}>
                    CONSULTA: {source.accessedOn}
                  </Text>
                </View>

                <Text style={styles.sourceArrow}>
                  ↗
                </Text>
              </Pressable>
            );
          })}

          <Text style={styles.note}>
            Los datos científicos están disponibles
            localmente. Consultar las páginas de
            referencia requiere conexión a internet.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.void,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },

  headerContent: {
    flex: 1,
    gap: 4,
  },

  headerTitle: {
    fontFamily: font.semibold,
    fontSize: 17,
    color: color.text,
  },

  close: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  closeText: {
    fontSize: 30,
    color: color.text,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },

  hero: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
    overflow: "hidden",
  },

  heroContent: {
    padding: 18,
    gap: 10,
  },

  classification: {
    fontFamily: font.monoMedium,
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  title: {
    fontFamily: font.bold,
    fontSize: 38,
    color: color.text,
  },

  description: {
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 23,
    color: color.muted,
  },

  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: 19,
    color: color.text,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  metric: {
    width: "47%",
    flexGrow: 1,
    padding: 14,
    gap: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  micro: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.muted,
    letterSpacing: 0.5,
  },

  metricValue: {
    fontFamily: font.semibold,
    fontSize: 18,
    color: color.ice,
  },

  metricStatus: {
    fontFamily: font.monoMedium,
    fontSize: 8,
  },

  metricContext: {
    fontFamily: font.regular,
    fontSize: 11,
    lineHeight: 17,
    color: color.muted,
  },

  panel: {
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    backgroundColor: color.panel,
  },

  source: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  sourceContent: {
    flex: 1,
    gap: 6,
  },

  organization: {
    fontFamily: font.monoMedium,
    fontSize: 10,
    color: color.ice,
  },

  sourceTitle: {
    fontFamily: font.semibold,
    fontSize: 14,
    color: color.text,
  },

  sourceArrow: {
    fontSize: 23,
    color: color.ice,
  },

  note: {
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 20,
    color: color.muted,
  },
});