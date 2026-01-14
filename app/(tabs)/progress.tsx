import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Dimensions, FlatList, StyleSheet, Text, View } from "react-native";
import { BarChart, LineChart } from "react-native-chart-kit";
import PageLayout from "../../components/PageLayout";

type ProgressEntry = {
  date: string;
  workoutsCompleted: number;
  details?: string[];
};

export default function ProgressTracking() {
  const { username, refresh } = useLocalSearchParams<{ username: string; refresh?: string }>(); 
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [totalSessions, setTotalSessions] = useState<number>(0);
  const screenWidth = Dimensions.get("window").width - 20;

  // Fetch progress from backend
  const loadProgress = async () => {
    try {
      const res = await fetch(`http://10.110.161.171:3000/progress/${username}`);
      if (!res.ok) {
        console.error("❌ Error fetching progress:", res.status);
        return;
      }
      const data = await res.json();
      setProgress(data.progress || []);
      setTotalSessions(data.progress?.length || 0);
    } catch (error) {
      console.error("❌ Error loading progress:", error);
    }
  };

  // Reload when tab is focused OR when "refresh" param changes
  useFocusEffect(
    useCallback(() => {
      if (username) loadProgress();
    }, [username])
  );

  useEffect(() => {
    if (refresh) {
      console.log("🔄 Refresh triggered from Workout:", refresh);
      loadProgress();
    }
  }, [refresh]);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-SG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getWeeklyData = () => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    progress.forEach((p) => {
      const d = new Date(p.date);
      counts[d.getDay()]++;
    });
    return counts;
  };

  const getMonthlyData = () => {
    const weeks: { [key: string]: number } = {};
    progress.forEach((p) => {
      const d = new Date(p.date);
      const week = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}`;
      weeks[week] = (weeks[week] || 0) + 1;
    });
    return { labels: Object.keys(weeks), data: Object.values(weeks) };
  };

  const weeklyData = getWeeklyData();
  const monthlyData = getMonthlyData();

  return (
    <PageLayout>
      <FlatList
        data={progress}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <Text style={styles.session}>Session {index + 1}</Text>
            <Text>Date: {formatDate(item.date)}</Text>
            <Text>Exercises: {item.workoutsCompleted}</Text>
            {item.details && item.details.length > 0 && (
              <Text>Details: {item.details.join(", ")}</Text>
            )}
          </View>
        )}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Progress Tracking</Text>
            <Text style={styles.metric}>Total Sessions: {totalSessions}</Text>

            <Text style={styles.chartTitle}>Sessions per Day (This Week)</Text>
            <BarChart
              data={{
                labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                datasets: [{ data: weeklyData }],
              }}
              width={screenWidth}
              height={220}
              yAxisLabel=""
              chartConfig={{
                backgroundColor: "#F8FAFC",
                backgroundGradientFrom: "#F8FAFC",
                backgroundGradientTo: "#F8FAFC",
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(55, 65, 81, ${opacity})`,
              }}
              style={styles.chart}
            />

            <Text style={styles.chartTitle}>Sessions per Week (This Month)</Text>
            {monthlyData.labels.length > 0 ? (
              <LineChart
                data={{
                  labels: monthlyData.labels,
                  datasets: [{ data: monthlyData.data }],
                }}
                width={screenWidth}
                height={220}
                yAxisLabel=""
                chartConfig={{
                  backgroundColor: "#F8FAFC",
                  backgroundGradientFrom: "#F8FAFC",
                  backgroundGradientTo: "#F8FAFC",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(55, 65, 81, ${opacity})`,
                }}
                style={styles.chart}
              />
            ) : (
              <Text>No monthly data yet.</Text>
            )}

            <Text style={styles.chartTitle}>Workout History</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  metric: { fontSize: 16, marginBottom: 20, textAlign: "center" },
  chartTitle: { fontSize: 18, fontWeight: "600", marginTop: 15, marginBottom: 5 },
  chart: { marginVertical: 8, borderRadius: 12 },
  card: { backgroundColor: "white", padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  session: { fontSize: 16, fontWeight: "bold" },
});
