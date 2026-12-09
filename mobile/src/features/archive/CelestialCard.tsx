import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { color, font } from "../../design/theme";

import { getPlanetPortrait } from "../../assets/portraits";

import type {
  CatalogEntry,
} from "../../domain/science/types";

import {
  CLASSIFICATION_LABELS,
  CLASSIFICATION_COLORS,
} from "./ArchiveFilters";

type Props = {
  entry: CatalogEntry;
  featured?: boolean;
  onPress: () => void;
};

export function CelestialPortrait({
  entry,
  featured = false,
}: {
  entry: CatalogEntry;
  featured?: boolean;
}) {
  const portrait = getPlanetPortrait(entry.id);

  return (
    <View
      style={[
        styles.visual,
        featured && styles.featuredVisual,
      ]}
    >
      <View style={styles.orbitOuter} />
      <View style={styles.orbitInner} />

      {portrait ? (
        <Image
          source={portrait}
          resizeMode="contain"
          accessible={false}
          style={styles.image}
        />
      ) : (
        <View style={styles.region}>
          {[42, 66, 92, 118].map(size => (
            <View
              key={size}
              style={[
                styles.regionRing,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                },
              ]}
            />
          ))}

          {Array.from({ length: 24 }, (_, index) => {
            const angle = index * 2.399;
            const radius = 28 + (index % 5) * 6;

            return (
              <View
                key={index}
                style={[
                  styles.regionDot,
                  {
                    left: 62 + Math.cos(angle) * radius,
                    top: 62 + Math.sin(angle) * radius,
                    opacity: 0.3 + (index % 4) * 0.15,
                  },
                ]}
              />
            );
          })}
        </View>
      )}

      <Text style={styles.identifier}>
        {entry.id.toUpperCase()}
      </Text>
    </View>
  );
}

export default function CelestialCard({
  entry,
  featured = false,
  onPress,
}: Props) {
  const tone =
    CLASSIFICATION_COLORS[entry.classification];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        `${entry.name}, ` +
        CLASSIFICATION_LABELS[entry.classification]
      }
      accessibilityHint="Abre la ficha científica"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        featured && styles.featuredCard,
        pressed && styles.pressed,
      ]}
    >
      <CelestialPortrait
        entry={entry}
        featured={featured}
      />

      <View style={styles.content}>
        {featured && (
          <Text style={styles.featuredLabel}>
            OBJETO DESTACADO
          </Text>
        )}

        <Text
          style={[
            styles.classification,
            { color: tone },
          ]}
        >
          {CLASSIFICATION_LABELS[entry.classification]}
        </Text>

        <Text
          style={[
            styles.name,
            featured && styles.featuredName,
          ]}
        >
          {entry.name}
        </Text>

        {featured && (
          <Text
            numberOfLines={3}
            style={styles.description}
          >
            {entry.description.text}
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={styles.action}>
            {featured
              ? "EXPLORAR FICHA CIENTÍFICA"
              : "VER FICHA"}
          </Text>

          <Text style={styles.arrow}>↗</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    flexGrow: 1,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 16,
    backgroundColor: color.panel,
    overflow: "hidden",
  },

  featuredCard: {
    width: "100%",
    borderColor: "#537DFF55",
    borderRadius: 20,
  },

  pressed: {
    opacity: 0.75,
  },

  visual: {
    height: 146,
    backgroundColor: "#070C16",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  featuredVisual: {
    height: 230,
  },

  image: {
    width: "92%",
    height: "90%",
  },

  orbitOuter: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: "#537DFF15",
  },

  orbitInner: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: "#537DFF22",
  },

  identifier: {
    position: "absolute",
    top: 10,
    left: 10,
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
  },

  region: {
    width: 128,
    height: 128,
    alignItems: "center",
    justifyContent: "center",
  },

  regionRing: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "#75DFB533",
  },

  regionDot: {
    position: "absolute",
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#75DFB5",
  },

  content: {
    padding: 13,
    gap: 7,
  },

  featuredLabel: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 1.4,
  },

  classification: {
    fontFamily: font.mono,
    fontSize: 9,
    textTransform: "uppercase",
  },

  name: {
    fontFamily: font.bold,
    fontSize: 19,
    color: color.text,
  },

  featuredName: {
    fontSize: 32,
    letterSpacing: -1,
  },

  description: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 21,
    color: color.muted,
  },

  footer: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: color.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  action: {
    flex: 1,
    fontFamily: font.monoMedium,
    fontSize: 9,
    color: color.ice,
  },

  arrow: {
    fontSize: 18,
    color: color.ice,
  },
});