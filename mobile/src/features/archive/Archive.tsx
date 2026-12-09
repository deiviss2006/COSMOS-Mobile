import { useMemo, useState } from "react";

import { useRouter } from "expo-router";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { color, font } from "../../design/theme";

import { FeaturePage } from "../../ui/FeaturePage";

import {
  findEntry,
  listEntries,
} from "../../domain/science/catalog";

import type {
  CatalogEntry,
} from "../../domain/science/types";

import ArchiveSearch from "./ArchiveSearch";

import ArchiveFilters, {
  matchesFilter,
  CLASSIFICATION_LABELS,
  type ArchiveFilter,
} from "./ArchiveFilters";

import CelestialCard from "./CelestialCard";
import CelestialDetail from "./CelestialDetail";
import Glossary from "./Glossary";

const entries = listEntries();
const featured = findEntry("saturno");

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function SectionHeader({
  title,
  code,
}: {
  title: string;
  code: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      <Text style={styles.code}>
        {code}
      </Text>
    </View>
  );
}

function ArchiveAction({
  title,
  description,
  symbol,
  tone,
  onPress,
}: {
  title: string;
  description: string;
  symbol: string;
  tone: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.actionIcon,
          {
            backgroundColor: `${tone}15`,
            borderColor: `${tone}33`,
          },
        ]}
      >
        <Text
          style={[
            styles.actionSymbol,
            { color: tone },
          ]}
        >
          {symbol}
        </Text>
      </View>

      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>
          {title}
        </Text>

        <Text style={styles.actionDescription}>
          {description}
        </Text>
      </View>

      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function Archive() {
  const router = useRouter();

  const [query, setQuery] = useState("");

  const [filter, setFilter] =
    useState<ArchiveFilter>("all");

  const [selected, setSelected] =
    useState<CatalogEntry | null>(null);

  const [glossaryVisible, setGlossaryVisible] =
    useState(false);

  const filtered = useMemo(() => {
    const search = normalize(query);

    return entries.filter(entry => {
      if (!matchesFilter(entry, filter)) {
        return false;
      }

      const searchable = normalize(
        [
          entry.name,
          entry.id,
          CLASSIFICATION_LABELS[
            entry.classification
          ],
          entry.description.text,
        ].join(" "),
      );

      return searchable.includes(search);
    });
  }, [query, filter]);

  const showFeatured =
    query.trim().length === 0 &&
    filter === "all";

  const bodyCount = entries.filter(
    entry => entry.type === "body",
  ).length;

  const regionCount = entries.filter(
    entry => entry.type === "region",
  ).length;

  return (
    <>
      <FeaturePage
        code="COSMOS / SCIENTIFIC ARCHIVE"
        title="Archivo científico"
        intro="El conocimiento del universo, al alcance de tu mano."
      >
        {/* Estado del archivo local */}

        <View style={styles.summary}>
          <View style={styles.summaryHeader}>
            <View style={styles.statusDot} />

            <Text style={styles.statusText}>
              ARCHIVO LOCAL OPERATIVO
            </Text>
          </View>

          <View style={styles.summaryStats}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {String(bodyCount).padStart(2, "0")}
              </Text>

              <Text style={styles.summaryLabel}>
                CUERPOS CELESTES
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {String(regionCount).padStart(2, "0")}
              </Text>

              <Text style={styles.summaryLabel}>
                REGIONES
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.offline}>
                LOCAL
              </Text>

              <Text style={styles.summaryLabel}>
                DISPONIBILIDAD
              </Text>
            </View>
          </View>
        </View>

        {/* Búsqueda y filtros */}

        <ArchiveSearch
          value={query}
          onChange={setQuery}
        />

        <ArchiveFilters
          value={filter}
          onChange={setFilter}
        />

        {/* Objeto destacado */}

        {showFeatured && featured && (
          <CelestialCard
            entry={featured}
            featured
            onPress={() => setSelected(featured)}
          />
        )}

        {/* Catálogo */}

        <SectionHeader
          title="Catálogo astronómico"
          code={`${filtered.length} REGISTROS`}
        />

        {filtered.length > 0 ? (
          <View style={styles.grid}>
            {filtered.map(entry => (
              <CelestialCard
                key={entry.id}
                entry={entry}
                onPress={() => setSelected(entry)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptySymbol}>⌕</Text>

            <Text style={styles.emptyTitle}>
              Sin resultados
            </Text>

            <Text style={styles.emptyDescription}>
              No encontramos objetos que coincidan
              con tu búsqueda.
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setQuery("");
                setFilter("all");
              }}
              style={styles.resetButton}
            >
              <Text style={styles.resetText}>
                RESTABLECER FILTROS
              </Text>
            </Pressable>
          </View>
        )}

        {/* Recursos educativos */}

        <SectionHeader
          title="Conocimiento"
          code="RECURSOS / 01"
        />

        <ArchiveAction
          title="Glosario astronómico"
          description="Comprende el lenguaje del universo."
          symbol="Aa"
          tone="#AE85FF"
          onPress={() => setGlossaryVisible(true)}
        />

        <ArchiveAction
          title="Fuentes y créditos"
          description="Referencias científicas y licencias."
          symbol="≡"
          tone="#75DFB5"
          onPress={() => router.push("/credits")}
        />

        {/* Preferencias */}

        <SectionHeader
          title="Sistema"
          code="CONTROL / 02"
        />

        <ArchiveAction
          title="Configuración"
          description="Personaliza tu experiencia de expedición."
          symbol="⚙"
          tone="#81DFFF"
          onPress={() => router.push("/settings")}
        />

        {__DEV__ && (
          <ArchiveAction
            title="Sonda de renderizado"
            description="Herramienta de diagnóstico gráfico."
            symbol="⌁"
            tone="#F2C879"
            onPress={() =>
              router.push("/renderer-probe")
            }
          />
        )}

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>
            COSMOS
          </Text>

          <Text style={styles.footerCode}>
            SCIENTIFIC KNOWLEDGE SYSTEM
          </Text>

          <Text style={styles.footerDescription}>
            Explora. Comprende. Descubre.
          </Text>

          <Text style={styles.footerCode}>
            ARCHIVO DISPONIBLE SIN CONEXIÓN
          </Text>
        </View>
      </FeaturePage>

      <CelestialDetail
        entry={selected}
        onClose={() => setSelected(null)}
      />

      <Glossary
        visible={glossaryVisible}
        onClose={() => setGlossaryVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  summary: {
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: "#537DFF44",
    borderRadius: 16,
    backgroundColor: "#0A1222",
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  statusText: {
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 0.7,
    color: color.success,
  },

  summaryStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  summaryItem: {
    flex: 1,
    gap: 7,
  },

  summaryValue: {
    fontFamily: font.bold,
    fontSize: 29,
    color: color.ice,
  },

  summaryLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    lineHeight: 13,
    color: color.muted,
  },

  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: color.line,
  },

  offline: {
    fontFamily: font.monoMedium,
    fontSize: 15,
    color: color.success,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 10,
  },

  sectionTitle: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: 19,
    color: color.text,
  },

  code: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.muted,
    letterSpacing: 0.5,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  empty: {
    alignItems: "center",
    padding: 24,
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  emptySymbol: {
    fontSize: 42,
    color: color.ice,
  },

  emptyTitle: {
    fontFamily: font.semibold,
    fontSize: 20,
    color: color.text,
  },

  emptyDescription: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 21,
    color: color.muted,
    textAlign: "center",
  },

  resetButton: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.orbit,
    backgroundColor: "#537DFF18",
  },

  resetText: {
    fontFamily: font.monoMedium,
    fontSize: 10,
    color: color.ice,
  },

  action: {
    minHeight: 80,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  pressed: {
    opacity: 0.75,
  },

  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  actionSymbol: {
    fontFamily: font.monoMedium,
    fontSize: 23,
  },

  actionContent: {
    flex: 1,
    gap: 5,
  },

  actionTitle: {
    fontFamily: font.semibold,
    fontSize: 16,
    color: color.text,
  },

  actionDescription: {
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 18,
    color: color.muted,
  },

  chevron: {
    fontSize: 28,
    color: color.muted,
  },

  footer: {
    paddingVertical: 28,
    alignItems: "center",
    gap: 9,
  },

  footerTitle: {
    fontFamily: font.bold,
    fontSize: 28,
    letterSpacing: 8,
    color: color.text,
  },

  footerCode: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
    color: color.muted,
    textAlign: "center",
  },

  footerDescription: {
    fontFamily: font.regular,
    fontSize: 13,
    color: color.ice,
    marginVertical: 5,
  },
});