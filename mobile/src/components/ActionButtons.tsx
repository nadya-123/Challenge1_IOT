import { Pressable, StyleSheet, Text, View } from "react-native";

type ActionButtonsProps = { onBarrierPress: () => void; barrierOpen: boolean };

export default function ActionButtons({ onBarrierPress, barrierOpen }: ActionButtonsProps) {
  return (
    <View style={styles.container}>
      <Pressable accessibilityRole="button" onPress={onBarrierPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.buttonText}>{barrierOpen ? "Fermer la barrière" : "Ouvrir la barrière"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 12, paddingBottom: 4, backgroundColor: "#F8FBFF" },
  button: { minHeight: 56, borderRadius: 13, padding: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#0066FF" },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", textAlign: "center" },
  pressed: { opacity: 0.78 },
});
