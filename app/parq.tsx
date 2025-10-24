import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ParqPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});

  const questions = [
    "Has your doctor ever said you should only do medically supervised physical activity?",
    "Do you feel pain in your chest when you do physical activity?",
    "In the past month, have you had chest pain when not doing physical activity?",
    "Do you lose balance because of dizziness or have you ever lost consciousness?",
    "Do you have a bone or joint problem that could be made worse by a change in physical activity?",
  ];

  const handleAnswer = (q: string, answer: string) => {
    setAnswers({ ...answers, [q]: answer });
  };

  const handleSubmit = () => {
    const hasYes = Object.values(answers).includes("Yes");

    if (hasYes) {
      Alert.alert("Warning", "Please consult your doctor before starting exercise.");
    } else {
      router.replace("/(tabs)/execution"); // go to execution if safe
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>PAR-Q+ Health Check</Text>

      {questions.map((q, i) => (
        <View key={i} style={styles.questionBox}>
          <Text style={styles.question}>{q}</Text>
          <View style={styles.answerRow}>
            <TouchableOpacity
              style={[styles.answerButton, answers[q] === "Yes" && styles.selectedYes]}
              onPress={() => handleAnswer(q, "Yes")}
            >
              <Text style={styles.answerText}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.answerButton, answers[q] === "No" && styles.selectedNo]}
              onPress={() => handleAnswer(q, "No")}
            >
              <Text style={styles.answerText}>No</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F8FAFC" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  questionBox: { marginBottom: 20 },
  question: { fontSize: 16, marginBottom: 10 },
  answerRow: { flexDirection: "row", justifyContent: "space-between" },
  answerButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
  },
  selectedYes: { backgroundColor: "#EF4444", borderColor: "#B91C1C" },
  selectedNo: { backgroundColor: "#10B981", borderColor: "#065F46" },
  answerText: { color: "white", fontWeight: "bold" },
  submitButton: {
    backgroundColor: "#3B82F6",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  submitText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
