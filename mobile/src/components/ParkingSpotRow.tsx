import { StyleSheet, Text, View } from "react-native";
import type { ParkingSpot } from "../types/parking";

export default function ParkingSpotRow({ spot }: { spot: ParkingSpot }) {
  const isFree = spot.state === "Libre";
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: isFree ? "#17834D" : "#C62828" }]} />
        <Text style={styles.id}>{spot.id}</Text>
        <Text style={styles.separator}>-</Text>
        <Text style={[styles.state, { color: isFree ? "#18794E" : "#B4232D" }]}>{spot.state}</Text>
      </View>
      <Text style={styles.distance}>{spot.distance}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, marginBottom: 9, backgroundColor: "#FFFFFF", borderRadius: 13, borderWidth: 1, borderColor: "#E0E6EA" },
  left: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 13, height: 13, borderRadius: 7, marginRight: 3 },
  id: { color: "#243244", fontSize: 15, fontWeight: "700" },
  separator: { color: "#667085", fontSize: 15 },
  state: { fontSize: 15, fontWeight: "600" },
  distance: { color: "#7B8794", fontSize: 14 },
});
