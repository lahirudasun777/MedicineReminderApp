import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HomeScreen() {
  const [medicines, setMedicines] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const loadMedicines = async () => {
      const stored = await AsyncStorage.getItem("medicines");
      if (stored) setMedicines(JSON.parse(stored));
    };

    const unsubscribe = router.events?.addListener("focus", loadMedicines);
    loadMedicines(); // load on start

    return unsubscribe;
  }, [router]);

  const handleDelete = async (index: number) => {
    Alert.alert("🗑 Delete", "Are you sure you want to remove this medicine?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = medicines.filter((_, i) => i !== index);
          setMedicines(updated);
          await AsyncStorage.setItem("medicines", JSON.stringify(updated));
        },
      },
    ]);
  };

  const sortedMeds = medicines.sort((a, b) => {
    const [aH, aM] = a.time.split(":").map(Number);
    const [bH, bM] = b.time.split(":").map(Number);
    return aH === bH ? aM - bM : aH - bH;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.header}>🗓 Today's Medicines</Text>

      <FlatList
        data={sortedMeds}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
            <Pressable style={styles.deleteButton} onPress={() => handleDelete(index)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text>No medicines scheduled for today.</Text>}
        contentContainerStyle={{ paddingBottom: 100 }} // make space for Add button
      />

      <Pressable style={styles.addButton} onPress={() => router.push("/add-medicine")}>
        <Text style={styles.addText}>+ Add Medicine</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "white", padding: 20 },
  header: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 10,
  },
  name: { fontSize: 18, fontWeight: "bold" },
  time: { fontSize: 14, color: "gray" },
  deleteButton: {
    backgroundColor: "red",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  deleteText: { color: "white", fontWeight: "bold" },
  addButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "blue",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 50,
    elevation: 5, // shadow for Android
  },
  addText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
