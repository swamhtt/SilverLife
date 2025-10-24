import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import PageLayout from "../components/PageLayout"; // ✅ shared layout

export default function AdminPage() {
  const router = useRouter();

  return (
    <PageLayout style={styles.centered}>
      <Text style={styles.title}>Admin Dashboard</Text>
      <Text style={styles.subtitle}>Manage Users and App Content</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace("/login")}
      >
        <Text style={styles.buttonText}>Logout</Text>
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
  button: { backgroundColor: "#EF4444", padding: 15, borderRadius: 12 },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
