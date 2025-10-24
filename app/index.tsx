import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import PageLayout from "../components/PageLayout"; // shared layout

export default function LandingPage() {
  const router = useRouter();

  return (
    <PageLayout style={styles.centered}>
      <Text style={styles.title}>Welcome to SilverLife</Text>
      <Text style={styles.subtitle}>Personalized Home Workouts for Seniors</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/login")}
      >
        <Text style={styles.buttonText}>Start</Text>
      </TouchableOpacity>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#555", marginBottom: 30, textAlign: "center" },
  button: { backgroundColor: "#3B82F6", padding: 20, borderRadius: 12 },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
