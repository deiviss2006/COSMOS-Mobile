import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";

import { color, font } from "../../design/theme";

import type {
  CatalogEntry,
} from "../../domain/science/types";

export type ArchiveFilter =
  | "all"
  | "planets"
  | "stars"
  | "satellites"
  | "dwarfs"
  | "regions";

const FILTERS: {
  id: ArchiveFilter;
  label: string;
}[] = [
  { id: "all", label: "Todos" },
  { id: "planets", label: "Planetas" },
  { id: "stars", label: "Estrellas" },
  { id: "satellites", label: "Satélites" },
  { id: "dwarfs", label: "Enanos" },
  { id: "regions", label: "Regiones" },
];

export const CLASSIFICATION_LABELS: Record<
  CatalogEntry["classification"],
  string
> = {
  estrella: "Estrella",
  "planeta-rocoso": "Planeta rocoso",
  "gigante-gaseoso": "Gigante gaseoso",
  "gigante-helado": "Gigante helado",
  "planeta-enano": "Planeta enano",
  "satelite-natural": "Satélite natural",
  region: "Región astronómica",
};

export const CLASSIFICATION_COLORS: Record<
  CatalogEntry["classification"],
  string
> = {
  estrella: "#FFB45E",
  "planeta-rocoso": "#81DFFF",
  "gigante-gaseoso": "#F2C879",
  "gigante-helado": "#537DFF",
  "planeta-enano": "#AE85FF",
  "satelite-natural": "#C3D5E8",
  region: "#75DFB5",
};

export function matchesFilter(
  entry: CatalogEntry,
  filter: ArchiveFilter,
): boolean {
  switch (filter) {
    case "all":
      return true;

    case "planets":
      return (
        entry.classification === "planeta-rocoso" ||
        entry.classification === "gigante-gaseoso" ||
        entry.classification === "gigante-helado"
      );

    case "stars":
      return entry.classification === "estrella";

    case "satellites":
      return entry.classification === "satelite-natural";

    case "dwarfs":
      return entry.classification === "planeta-enano";

    case "regions":
      return entry.type === "region";
  }
}

type Props = {
  value: ArchiveFilter;
  onChange: (value: ArchiveFilter) => void;
};

export default function ArchiveFilters({
  value,
  onChange,
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTERS.map(filter => {
        const active = filter.id === value;

        return (
          <Pressable
            key={filter.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(filter.id)}
            style={[
              styles.filter,
              active && styles.active,
            ]}
          >
            <Text
              style={[
                styles.label,
                active && styles.activeLabel,
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingVertical: 2,
  },

  filter: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
  },

  active: {
    borderColor: color.orbit,
    backgroundColor: "#537DFF22",
  },

  label: {
    fontFamily: font.regular,
    fontSize: 13,
    color: color.muted,
  },

  activeLabel: {
    color: color.ice,
    fontFamily: font.semibold,
  },
});