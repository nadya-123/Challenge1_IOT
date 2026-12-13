import { StyleSheet, Text, View } from "react-native";

type StatCardProps = { value: number; label: string; tone: "blue" | "green" | "red" };

const tones = {
  blue: { background: "#EBF3FF", accent: "#1558A6" },
  green: { background: "#E6F8F0", accent: "#18794E" },
  red: { background: "#FEE2E2", accent: "#B4232D" },
};

export default function StatCard({ value, label, tone }: StatCardProps) {
  const colors = tones[tone];
  return (
    <View style={[styles.card, { backgroundColor: colors.background }]}>
      <Text style={[styles.value, { color: colors.accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 94, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, justifyContent: "center" },
  value: { fontSize: 24, fontWeight: "800", marginBottom: 2 },
  label: { color: "#263447", fontSize: 14 },
});
