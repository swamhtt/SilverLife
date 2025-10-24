import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import PageLayout from "../../components/PageLayout";
import { API_URL } from "../../config";

type ProfileForm = {
  name: string;
  age: string;
  gender: string;
  condition: string[];
  mobility: string;
  equipment: string[];
};

export default function ProfilePage() {
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    age: "",
    gender: "",
    condition: [],
    mobility: "",
    equipment: [],
  });
  const [isUpdate, setIsUpdate] = useState(false);

  // Dropdown state
  const [genderOpen, setGenderOpen] = useState(false);
  const [mobilityOpen, setMobilityOpen] = useState(false);

  // Load logged-in username and retrieve profile
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUsername = await AsyncStorage.getItem("loggedInUser");
        if (storedUsername) {
          setUsername(storedUsername);

          // Retrieve profile from MongoDB
          const res = await axios.get(`${API_URL}/profile/${storedUsername}`);
          if (res.data) {
            setForm(res.data);
            setIsUpdate(true);
          }
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      }
    };
    loadUser();
  }, []);

  const saveProfile = async () => {
    if (!form.name || !form.age || !form.gender) {
      Alert.alert("Missing Info", "Please fill in all required fields.");
      return;
    }

    try {
      if (!username) throw new Error("No logged-in user");

      // Send to MongoDB
      await axios.post(`${API_URL}/profile/${username}`, form);

      Alert.alert("Success", "Profile saved successfully!");

      // Pass a refresh param so this page reloads
      router.push({
        pathname: "/(tabs)/workout",
        params: { refresh: Date.now().toString(), username },
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Could not save profile. Try again.");
    }
  };

  const handleNameChange = (text: string) => {
    if (text.length === 0) {
      setForm({ ...form, name: "" });
    } else {
      setForm({ ...form, name: text.charAt(0).toUpperCase() + text.slice(1) });
    }
  };

  const handleAgeChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "").slice(0, 2);
    setForm({ ...form, age: digits });
  };

  const toggleSelection = (field: "condition" | "equipment", value: string) => {
    const current = form[field];
    if (current.includes(value)) {
      setForm({ ...form, [field]: current.filter((item) => item !== value) });
    } else {
      setForm({ ...form, [field]: [...current, value] });
    }
  };

  return (
    <PageLayout>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 50 }}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Profile & Health Details</Text>

        {/* Name */}
        <TextInput
          placeholder="Name"
          placeholderTextColor="#888"
          style={styles.input}
          value={form.name}
          onChangeText={handleNameChange}
        />

        {/* Age */}
        <TextInput
          placeholder="Age"
          placeholderTextColor="#888"
          style={styles.input}
          keyboardType="numeric"
          value={form.age}
          onChangeText={handleAgeChange}
        />

        {/* Gender */}
        <Text style={styles.label}>Gender</Text>
        <DropDownPicker
          open={genderOpen}
          value={form.gender}
          items={[
            { label: "Male", value: "Male" },
            { label: "Female", value: "Female" },
          ]}
          setOpen={setGenderOpen}
          setValue={(cb) =>
            setForm((prev) => ({ ...prev, gender: cb(prev.gender) }))
          }
          style={styles.dropdown}
          dropDownContainerStyle={styles.dropdownContainer}
          placeholder="Select Gender"
          zIndex={3000}
          zIndexInverse={1000}
          listMode="SCROLLVIEW"
          scrollViewProps={{ nestedScrollEnabled: true }}
        />

        {/* Medical Conditions */}
        <Text style={styles.label}>Medical Conditions</Text>
        <View style={styles.optionsWrapper}>
          {["Diabetes", "Heart Issues", "Knee Problems", "Arthritis"].map((c) => (
            <Pressable
              key={c}
              style={[
                styles.option,
                form.condition.includes(c) && styles.optionSelected,
              ]}
              onPress={() => toggleSelection("condition", c)}
            >
              <Text
                style={[
                  styles.optionText,
                  form.condition.includes(c) && styles.optionTextSelected,
                ]}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Mobility */}
        <Text style={styles.label}>Mobility Level</Text>
        <DropDownPicker
          open={mobilityOpen}
          value={form.mobility}
          items={[
            { label: "Low", value: "Low" },
            { label: "Medium", value: "Medium" },
            { label: "High", value: "High" },
          ]}
          setOpen={setMobilityOpen}
          setValue={(cb) =>
            setForm((prev) => ({ ...prev, mobility: cb(prev.mobility) }))
          }
          style={styles.dropdown}
          dropDownContainerStyle={styles.dropdownContainer}
          placeholder="Select Mobility"
          zIndex={2000}
          zIndexInverse={2000}
          listMode="SCROLLVIEW"
          scrollViewProps={{ nestedScrollEnabled: true }}
        />

        {/* Equipment */}
        <Text style={styles.label}>Equipment at Home</Text>
        <View style={styles.optionsWrapper}>
          {["Dumbbells", "Resistance Band", "Yoga Mat"].map((e) => (
            <Pressable
              key={e}
              style={[
                styles.option,
                form.equipment.includes(e) && styles.optionSelected,
              ]}
              onPress={() => toggleSelection("equipment", e)}
            >
              <Text
                style={[
                  styles.optionText,
                  form.equipment.includes(e) && styles.optionTextSelected,
                ]}
              >
                {e}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Save */}
        <TouchableOpacity style={styles.button} onPress={saveProfile}>
          <Text style={styles.buttonText}>
            {isUpdate ? "Update Workout" : "Generate Workout"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  label: { fontSize: 16, fontWeight: "500", marginVertical: 8 },
  dropdown: {
    marginBottom: 15,
    borderColor: "#ddd",
    borderRadius: 10,
  },
  dropdownContainer: {
    borderColor: "#ddd",
  },
  optionsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  option: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    margin: 5,
    backgroundColor: "#E5E7EB",
  },
  optionSelected: {
    backgroundColor: "#3B82F6",
    borderColor: "#2563EB",
  },
  optionText: { fontSize: 14, color: "#374151" },
  optionTextSelected: { color: "white", fontWeight: "bold" },
  button: {
    backgroundColor: "#10B981",
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
