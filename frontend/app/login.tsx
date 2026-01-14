import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import PageLayout from "../components/PageLayout";
import PrimaryButton from "../components/PrimaryButton";
import { API_URL } from "../config"; // points to http://192.168.1.12:3000

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      alert("Please enter both username and password");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      alert(res.data.message);

      // Save username
      await AsyncStorage.setItem("loggedInUser", username);

      // Navigate directly to Workout page and pass username
      router.replace({
        pathname: "/(tabs)/workout",
        params: { username },
      });
    } catch (error: any) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <PageLayout>
      <Text style={styles.title}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Enter your password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <PrimaryButton title="Login" onPress={handleLogin} />
      <PrimaryButton title="Go to Register" onPress={() => router.push("/register")} />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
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
