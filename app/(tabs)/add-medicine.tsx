import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useSearchParams } from "expo-router";
import * as Notifications from "expo-notifications";

export default function EditMedicineScreen() {
  const router = useRouter();
  const { index } = useSearchParams(); // get index from query
  const idx = parseInt(index); // convert to number
  const [medicineName, setMedicineName] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    const loadMedicine = async () => {
      const stored = await AsyncStorage.getItem("medicines");
      if (stored) {
        const meds = JSON.parse(stored);
        const med = meds[idx];
        if (med) {
          setMedicineName(med.name);
          setTime(med.time);
        }
      }
    };
    loadMedicine();
  }, [idx]);

  const handleSave = async () => {
    if (!medicineName || !time) {
      Alert.alert("⚠️ Missing Info", "Please enter medicine name and time.");
      return;
    }

    try {
      const stored = await AsyncStorage.getItem("medicines");
      const meds = stored ? JSON.parse(stored) : [];
      meds[idx] = { name: medicineName, time };
      await AsyncStorage.setItem("medicines", JSON.stringify(meds));

      // Cancel all previous notifications and schedule new ones
      await Notifications.cancelAllScheduledNotificationsAsync();
      meds.forEach(async (med) => {
        const [hour, minute] = med.time.split(":").map(Number);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "💊 Medicine Reminder",
            body: `It's time to take your medicine: ${med.name}`,
          },
          trigger: { hour, minute, repeats: true },
        });
      });

      Alert.alert("✅ Updated Successfully");
      router.push("/"); // go back to Home
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Medicine Name</Text>
      <TextInput
        style={styles.input}
        value={medicineName}
        onChangeText={setMedicineName}
        placeholder="Enter medicine name"
      />

      <Text style={styles.label}>Time (HH:MM)</Text>
      <TextInput
        style={styles.input}
        value={time}
        onChangeText={setTime}
        placeholder="e.g. 08:00"
      />

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Save Changes</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "white" },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "green",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
