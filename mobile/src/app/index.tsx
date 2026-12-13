import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ActionButtons from "../components/ActionButtons";
import Header from "../components/Header";
import ParkingSpotRow from "../components/ParkingSpotRow";
import SearchBar from "../components/SearchBar";
import StatCard from "../components/StatCard";
import { initialParkingSpots } from "../data/parkingData";
import type { ParkingSpot } from "../types/parking";

const wsUrl = process.env.EXPO_PUBLIC_WS_URL;
type ParkingMessage = { type: "state"; places: { id: string; etat: string; distance: number | null }[]; libres: number; total: number; connu: boolean; complet: boolean; barrier: "OUVERTE" | "FERMEE" | "INCONNUE" };
type SocketMessage = ParkingMessage | { type: "command_ack"; command: "OUVRIR" | "FERMER" } | { type: "error"; message: string };

export default function Index() {
  const [spots, setSpots] = useState<ParkingSpot[]>(initialParkingSpots);
  const [query, setQuery] = useState("");
  const [connected, setConnected] = useState(false);
  const [barrier, setBarrier] = useState<"OUVERTE" | "FERMEE" | "INCONNUE">("INCONNUE");
  const [full, setFull] = useState(false);
  const [parkingKnown, setParkingKnown] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!wsUrl) return;
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout>;
    let stopped = false;
    const connect = () => {
      if (stopped) return;
      socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      socket.onopen = () => setConnected(true);
      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        setConnected(false);
        retry = setTimeout(connect, 2500);
      };
      socket.onerror = () => socket?.close();
      socket.onmessage = event => {
        try {
          const data = JSON.parse(event.data as string) as SocketMessage;
          if (data.type === "command_ack") {
            Alert.alert("Commande transmise", `Le Fog a envoyé ${data.command} à Mosquitto.`);
            return;
          }
          if (data.type === "error") {
            Alert.alert("Commande impossible", data.message);
            return;
          }
          if (data.type !== "state") return;
          const nextSpots: ParkingSpot[] = data.places.map(place => ({
            id: place.id,
            state: place.etat === "LIBRE" ? "Libre" : place.etat === "OCCUPEE" ? "Occupée" : "Hors ligne",
            distance: place.distance == null ? "--" : `${place.distance.toFixed(1)} cm`,
          }));
          setSpots(nextSpots);
          setBarrier(data.barrier);
          setFull(data.complet);
          setParkingKnown(data.connu);
        } catch { /* Ignore les trames invalides. */ }
      };
    };
    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socketRef.current = null;
      socket?.close();
    };
  }, []);

  const freeCount = spots.filter(spot => spot.state === "Libre").length;
  const occupiedCount = spots.filter(spot => spot.state === "Occupée").length;
  const filteredSpots = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return spots;
    return spots.filter(spot => spot.id.toLocaleLowerCase().includes(normalizedQuery) || spot.state.toLocaleLowerCase().includes(normalizedQuery));
  }, [query, spots]);

  const sendBarrierCommand = (command: "OUVRIR" | "FERMER") => {
    if (!wsUrl) return Alert.alert("Configuration requise", "Définissez EXPO_PUBLIC_WS_URL dans le fichier .env.");
    // Les commandes partent sur le même canal WebSocket, le serveur les publie sur MQTT.
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return Alert.alert("Fog indisponible", "Attends que l'application indique la connexion au Fog, puis réessaie.");
    }
    socket.send(JSON.stringify({ type: "barrier", command }));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.container}>
        <Header />
        <SearchBar query={query} onChangeText={setQuery} />
        <View style={styles.statsZone}>
          <StatCard value={spots.length} label="Total" tone="blue" />
          <StatCard value={freeCount} label="Libres" tone="green" />
          <StatCard value={occupiedCount} label="Occupées" tone="red" />
        </View>
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>Parking : {!parkingKnown ? "État inconnu" : full ? "Complet" : "Non complet"}</Text>
          <Text style={styles.statusText}>Barrière : {barrier === "OUVERTE" ? "Ouverte" : barrier === "FERMEE" ? "Fermée" : "Inconnue"}</Text>
          <Text style={styles.connection}>{connected ? "Temps réel connecté" : "Connexion au serveur…"}</Text>
        </View>
        <View style={styles.listZone}>
          <Text style={styles.listTitle}>Places proches de vous</Text>
          {!connected && spots === initialParkingSpots ? <ActivityIndicator color="#0066FF" /> : null}
          <FlatList data={filteredSpots} keyExtractor={item => item.id} renderItem={({ item }) => <ParkingSpotRow spot={item} />}
            contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}
            ListEmptyComponent={<Text style={styles.emptyText}>Aucune place ne correspond à cette recherche.</Text>} />
        </View>
        <ActionButtons onBarrierPress={() => sendBarrierCommand(barrier === "OUVERTE" ? "FERMER" : "OUVRIR")} barrierOpen={barrier === "OUVERTE"} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8FBFF" },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 6 },
  statsZone: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 12 },
  statusCard: { padding: 12, marginBottom: 12, borderRadius: 13, backgroundColor: "#EAF2FF", gap: 4 },
  statusText: { color: "#12365C", fontSize: 15, fontWeight: "700" },
  connection: { color: "#667085", fontSize: 12 },
  listZone: { flex: 1, minHeight: 120, backgroundColor: "#FFFFFF", borderRadius: 17, borderWidth: 1, borderColor: "#E2E8F0", padding: 14, paddingBottom: 6 },
  listTitle: { color: "#0866D7", fontSize: 20, lineHeight: 27, fontWeight: "800", marginBottom: 8 },
  listContent: { paddingBottom: 4, flexGrow: 1 },
  emptyText: { color: "#64748B", fontSize: 14, paddingVertical: 20, textAlign: "center" },
});
