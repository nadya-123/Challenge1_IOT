import { StyleSheet, Text, View } from "react-native";

export default function Header() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Parking</Text>
      <Text style={styles.subtitle}>Campus FSTE · Places à proximité</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 18 },
  title: { color: "#032B59", fontSize: 32, fontWeight: "800", letterSpacing: -0.7 },
  subtitle: { color: "#172033", fontSize: 16, marginTop: 3 },
});
