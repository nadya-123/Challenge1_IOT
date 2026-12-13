import { StyleSheet, TextInput } from "react-native";

type SearchBarProps = { query: string; onChangeText: (text: string) => void };

export default function SearchBar({ query, onChangeText }: SearchBarProps) {
  return (
    <TextInput
      accessibilityLabel="Rechercher une place de parking"
      style={styles.input}
      placeholder="Rechercher une place (ex. P01)..."
      placeholderTextColor="#94A3B8"
      value={query}
      onChangeText={onChangeText}
      autoCapitalize="characters"
      returnKeyType="search"
      clearButtonMode="while-editing"
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 58,
    paddingHorizontal: 16,
    marginBottom: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#172033",
    fontSize: 15,
  },
});
