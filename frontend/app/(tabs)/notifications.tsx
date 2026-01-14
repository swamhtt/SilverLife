import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import PageLayout from "../../components/PageLayout";

export default function Notifications() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  // Load notification preference
  useEffect(() => {
    const loadPreference = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("loggedInUser");
        if (storedUser) {
          setUsername(storedUser);

          // Load saved preference for this user
          const savedPref = await AsyncStorage.getItem(
            `notifications_${storedUser}`
          );
          if (savedPref !== null) {
            setIsEnabled(savedPref === "true");
          } else {
            // New user default off
            setIsEnabled(false);
          }
        }
      } catch (err) {
        console.error("Error loading notifications:", err);
      }
    };
    loadPreference();
  }, []);

  // Save preference
  const toggleSwitch = async () => {
    try {
      const newValue = !isEnabled;
      setIsEnabled(newValue);

      if (username) {
        await AsyncStorage.setItem(
          `notifications_${username}`,
          newValue.toString()
        );
      }

      if (newValue) {
        Alert.alert(
          "Notifications Enabled",
          "You are now willing to receive notifications or alerts."
        );
      }
    } catch (err) {
      console.error("Error saving notifications:", err);
    }
  };

  return (
    <PageLayout>
      <View style={styles.container}>
        <Text style={styles.title}>Notifications & Reminders</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Receive Notifications</Text>
          <Switch
            trackColor={{ false: "#ccc", true: "#34D399" }}
            thumbColor={isEnabled ? "#10B981" : "#f4f3f4"}
            onValueChange={toggleSwitch}
            value={isEnabled}
          />
        </View>
      </View>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: "500",
  },
  info: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
  },
});
