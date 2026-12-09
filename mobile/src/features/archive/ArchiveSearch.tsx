import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { color, font } from "../../design/theme";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function ArchiveSearch({
  value,
  onChange,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.symbol}>⌕</Text>

      <TextInput
        accessibilityLabel="Buscar cuerpos celestes"
        value={value}
        onChangeText={onChange}
        placeholder="Buscar en el universo..."
        placeholderTextColor={color.muted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.input}
      />

      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpiar búsqueda"
          onPress={() => onChange("")}
          style={styles.clear}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    backgroundColor: color.panel,
  },

  symbol: {
    fontSize: 28,
    color: color.ice,
  },

  input: {
    flex: 1,
    minHeight: 54,
    fontFamily: font.regular,
    fontSize: 15,
    color: color.text,
  },

  clear: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  clearText: {
    color: color.muted,
    fontSize: 24,
  },
});