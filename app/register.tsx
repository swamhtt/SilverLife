import axios from "axios";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import PageLayout from "../components/PageLayout";
import PrimaryButton from "../components/PrimaryButton";
import { API_URL } from "../config"; // http://192.168.1.12:3000

export default function RegisterScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (!username || !password) {
      alert("Please enter both username and password");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/register`, { username, password });
      alert(res.data.message);
      router.push("/login"); 
    } catch (error: any) {
      alert(error.response?.data?.error || "Registration failed");
    }
  };

  return (
    <PageLayout>
      <Text style={styles.title}>Register</Text>

      <TextInput
        style={styles.input}
        placeholder="Choose a username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Choose a password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <PrimaryButton title="Register" onPress={handleRegister} />
      <PrimaryButton title="Go to Login" onPress={() => router.push("/login")} />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 14,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: "white",
    fontSize: 16,
  },
});
