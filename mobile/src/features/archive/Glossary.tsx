import { useState } from "react";

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { color, font } from "../../design/theme";

import { GLOSSARY } from "./glossaryData";
import ArchiveSearch from "./ArchiveSearch";

type Props = {
  visible: boolean;
  onClose: () => void;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function Glossary({
  visible,
  onClose,
}: Props) {
  const [expanded, setExpanded] =
    useState<string | null>(null);

  const [query, setQuery] = useState("");

  const terms = GLOSSARY.filter(entry =>
    normalize(
      `${entry.term} ${entry.category} ${entry.definition}`,
    ).includes(normalize(query)),
  );

  function close() {
    setQuery("");
    setExpanded(null);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={close}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.code}>
              COSMOS / CONOCIMIENTO
            </Text>

            <Text style={styles.title}>
              Glosario
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar glosario"
            onPress={close}
            style={styles.close}
          >
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.description}>
            Comprende los conceptos científicos
            utilizados durante tus expediciones.
          </Text>

          <ArchiveSearch
            value={query}
            onChange={setQuery}
          />

          <Text style={styles.code}>
            {terms.length} CONCEPTOS DISPONIBLES
          </Text>

          {terms.map(entry => {
            const active = expanded === entry.id;

            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityState={{
                  expanded: active,
                }}
                onPress={() =>
                  setExpanded(
                    active ? null : entry.id,
                  )
                }
                style={[
                  styles.card,
                  active && styles.active,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.symbolBox}>
                    <Text style={styles.symbol}>
                      {entry.symbol}
                    </Text>
                  </View>

                  <View style={styles.cardContent}>
                    <Text style={styles.category}>
                      {entry.category}
                    </Text>

                    <Text style={styles.term}>
                      {entry.term}
                    </Text>
                  </View>

                  <Text style={styles.indicator}>
                    {active ? "−" : "+"}
                  </Text>
                </View>

                {active && (
                  <Text style={styles.definition}>
                    {entry.definition}
                  </Text>
                )}
              </Pressable>
            );
          })}

          {terms.length === 0 && (
            <Text style={styles.description}>
              No se encontraron conceptos.
            </Text>
          )}

          <Text style={styles.footer}>
            GLOSARIO EDUCATIVO / CONSULTA LOCAL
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
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },

  headerContent: {
    flex: 1,
    gap: 6,
  },

  code: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.ice,
    letterSpacing: 0.6,
  },

  title: {
    fontFamily: font.bold,
    fontSize: 30,
    color: color.text,
  },

  close: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 12,
    backgroundColor: color.panel,
    alignItems: "center",
    justifyContent: "center",
  },

  closeText: {
    fontSize: 30,
    color: color.text,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },

  description: {
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 23,
    color: color.muted,
  },

  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.panel,
    gap: 14,
  },

  active: {
    borderColor: "#537DFF66",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  symbolBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#537DFF18",
    alignItems: "center",
    justifyContent: "center",
  },

  symbol: {
    fontFamily: font.monoMedium,
    fontSize: 20,
    color: color.ice,
  },

  cardContent: {
    flex: 1,
    gap: 5,
  },

  category: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.muted,
  },

  term: {
    fontFamily: font.semibold,
    fontSize: 16,
    color: color.text,
  },

  indicator: {
    fontSize: 22,
    color: color.ice,
  },

  definition: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingTop: 14,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 23,
    color: color.muted,
  },

  footer: {
    paddingVertical: 16,
    textAlign: "center",
    fontFamily: font.mono,
    fontSize: 9,
    color: color.muted,
  },
});