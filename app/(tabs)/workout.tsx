import { Video } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import React, { useEffect, useRef, useState } from "react";
import { Alert, BackHandler, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";
import PageLayout from "../../components/PageLayout";

type MobilityLevel = "low" | "medium" | "high";
type Equip = "Dumbbells" | "Resistance Band" | "Yoga Mat";
type Condition = "Diabetes" | "Heart Issues" | "Knee Problems" | "Arthritis";

type ProfileForm = {
  name: string;
  age: string;
  gender: string;
  condition: string[];
  mobility: string;
  equipment: string[];
};

type Exercise = {
  name: string;                  
  durationSec: number | null;    
  video: number | string;        
  mobility: MobilityLevel | "any";
  requires: Equip | null;        
  tags: Array<
    | "warmup"
    | "cooldown"
    | "cardio"
    | "core"
    | "strength"
    | "stretch"
    | "balance"
    | "grip-heavy"
    | "knee-load"
    | "hip-knee-flexion"
    | "high-intensity"
  >;
};

const V = {
  // Warmups
  warmNeckShoulder: require("../../assets/videos/warmNeckShoulder.mp4"),
  warmAnkleCircles: require("../../assets/videos/warmAnkleCircles.mp4"),

  // Low mobility base
  seatedMarching: require("../../assets/videos/seatedMarching.mp4"),
  chairYogaFlow: require("../../assets/videos/warmNeckShoulder.mp4"),
  corePelvicTilts: require("../../assets/videos/corePelvicTilts.mp4"),
  coreTorsoTwists: require("../../assets/videos/coreTorsoTwists.mp4"),

  // Medium mobility base
  wallPushups: require("../../assets/videos/wallPushups.mp4"),
  seatedArmRaises: require("../../assets/videos/seatedArmRaises.mp4"),
  coreStandingKneeLifts: require("../../assets/videos/coreStandingKneeLifts.mp4"),
  coreStandingSideBends:require("../../assets/videos/coreStandingSideBends.mp4"),

  // High mobility base
  chairSquats: require("../../assets/videos/chairSquats.mp4"),
  standingCalfRaises: require("../../assets/videos/standingCalfRaises.mp4"),
  coreBirdDog: require("../../assets/videos/coreBirdDog.mp4"),
  coreGluteBridge: require("../../assets/videos/coreGluteBridge.mp4"),

  // Equipment variants
  seatedDumbbellCurls: require("../../assets/videos/seatedDumbbellCurls.mp4"),
  standingDumbbellCurls: require("../../assets/videos/standingDumbbellCurls.mp4"),
  dumbbellShoulderPress: require("../../assets/videos/dumbbellShoulderPress.mp4"),
  seatedBandRows: require("../../assets/videos/warmNeckShoulder.mp4"),
  standingBandRows: require("../../assets/videos/warmNeckShoulder.mp4"),
  bandSideSteps: require("../../assets/videos/warmNeckShoulder.mp4"),
  seatedForwardBend: require("../../assets/videos/seatedForwardBend.mp4"),
  catCow: require("../../assets/videos/catCow.mp4"),
  plankModified: require("../../assets/videos/plankModified.mp4"),

  // Condition-friendly
  legExtensions: require("../../assets/videos/legExtensions.mp4"),
  hipAbductions: require("../../assets/videos/hipAbductions.mp4"),
  handWristStretches: require("../../assets/videos/handWristStretches.mp4"),
  walkingInPlace: require("../../assets/videos/walkingInPlace.mp4"),
  standingMarchArmSwing: require("../../assets/videos/standingMarchArmSwing.mp4"),

  // Fallback / cooldown
  lightStretching: require("../../assets/videos/lightStretching.mp4"),
  cooldownBreathingStretch: require("../../assets/videos/cooldownBreathingStretch.mp4"),
  cooldownSeatedForwardBend: require("../../assets/videos/cooldownSeatedForwardBend.mp4"),
};

const EXERCISES: Exercise[] = [
  // Warmups (any mobility) 
  {
    name: "Warm-up: Gentle Neck & Shoulder Rolls (2 min)",
    durationSec: 120,
    video: V.warmNeckShoulder,
    mobility: "any",
    requires: null,
    tags: ["warmup", "stretch"],
  },
  {
    name: "Warm-up: Ankle Circles (seated or standing) (2 min)",
    durationSec: 120,
    video: V.warmAnkleCircles,
    mobility: "any",
    requires: null,
    tags: ["warmup", "balance", "stretch"],
  },

  // Low mobility base 
  {
    name: "Seated Marching (3 min)",
    durationSec: 180,
    video: V.seatedMarching,
    mobility: "low",
    requires: null,
    tags: ["cardio"],
  },
  {
    name: "Chair Yoga Flow (5 min)",
    durationSec: 300,
    video: V.chairYogaFlow,
    mobility: "low",
    requires: null,
    tags: ["stretch", "balance"],
  },
  {
    name: "Core: Seated Pelvic Tilts (3 × 10 reps)",
    durationSec: null,
    video: V.corePelvicTilts,
    mobility: "low",
    requires: null,
    tags: ["core"],
  },
  {
    name: "Core: Seated Torso Twists (2 × 10 reps)",
    durationSec: null,
    video: V.coreTorsoTwists,
    mobility: "low",
    requires: null,
    tags: ["core"],
  },

  // Medium mobility base 
  {
    name: "Wall Push-ups (3 × 10 reps)",
    durationSec: null,
    video: V.wallPushups,
    mobility: "medium",
    requires: null,
    tags: ["strength"],
  },
  {
    name: "Seated Arm Raises (3 × 15 reps)",
    durationSec: null,
    video: V.seatedArmRaises,
    mobility: "medium",
    requires: null,
    tags: ["strength"],
  },
  {
    name: "Core: Standing Knee Lifts (3 × 12 reps)",
    durationSec: null,
    video: V.coreStandingKneeLifts,
    mobility: "medium",
    requires: null,
    tags: ["core", "cardio", "hip-knee-flexion"],
  },
  {
    name: "Core: Standing Side Bends (2 × 8 reps)",
    durationSec: null,
    video: V.coreStandingSideBends,
    mobility: "medium",
    requires: null,
    tags: ["core"],
  },

  // High mobility base 
  {
    name: "Chair Squats (3 × 10 reps)",
    durationSec: null,
    video: V.chairSquats,
    mobility: "high",
    requires: null,
    tags: ["strength", "knee-load", "hip-knee-flexion", "high-intensity"],
  },
  {
    name: "Standing Calf Raises (3 × 12 reps)",
    durationSec: null,
    video: V.standingCalfRaises,
    mobility: "high",
    requires: null,
    tags: ["strength", "balance"],
  },
  {
    name: "Core: Bird Dog (3 × 8 reps)",
    durationSec: null,
    video: V.coreBirdDog,
    mobility: "high",
    requires: "Yoga Mat",
    tags: ["core", "balance"],
  },
  {
    name: "Core: Glute Bridge (3 × 10 reps)",
    durationSec: null,
    video: V.coreGluteBridge,
    mobility: "high",
    requires: "Yoga Mat",
    tags: ["core", "hip-knee-flexion"],
  },

  // Equipment variants 
  {
    name: "Seated Dumbbell Bicep Curls (3 × 12 reps)",
    durationSec: null,
    video: V.seatedDumbbellCurls,
    mobility: "low",
    requires: "Dumbbells",
    tags: ["strength", "grip-heavy"],
  },
  {
    name: "Standing Dumbbell Bicep Curls (3 × 12 reps)",
    durationSec: null,
    video: V.standingDumbbellCurls,
    mobility: "medium",
    requires: "Dumbbells",
    tags: ["strength", "grip-heavy"],
  },
  {
    name: "Standing Dumbbell Shoulder Press (3 × 10 reps)",
    durationSec: null,
    video: V.dumbbellShoulderPress,
    mobility: "high",
    requires: "Dumbbells",
    tags: ["strength", "grip-heavy", "high-intensity"],
  },
  {
    name: "Seated Resistance Band Rows (3 × 12 reps)",
    durationSec: null,
    video: V.seatedBandRows,
    mobility: "low",
    requires: "Resistance Band",
    tags: ["strength"],
  },
  {
    name: "Standing Resistance Band Rows (3 × 12 reps)",
    durationSec: null,
    video: V.standingBandRows,
    mobility: "medium",
    requires: "Resistance Band",
    tags: ["strength"],
  },
  {
    name: "Resistance Band Side Steps (3 × 12 reps)",
    durationSec: null,
    video: V.bandSideSteps,
    mobility: "high",
    requires: "Resistance Band",
    tags: ["strength", "balance"],
  },
  {
    name: "Seated Forward Bend Stretch (2 min)",
    durationSec: 120,
    video: V.seatedForwardBend,
    mobility: "low",
    requires: "Yoga Mat",
    tags: ["stretch"],
  },
  {
    name: "Cat-Cow Stretch (on mat) (5 reps)",
    durationSec: null,
    video: V.catCow,
    mobility: "medium",
    requires: "Yoga Mat",
    tags: ["stretch"],
  },
  {
    name: "Plank (modified) (hold 15s)",
    durationSec: 15,
    video: V.plankModified,
    mobility: "high",
    requires: "Yoga Mat",
    tags: ["core", "high-intensity"],
  },

  // Condition-friendly
  {
    name: "Seated Leg Extensions (3 × 10 reps)",
    durationSec: null,
    video: V.legExtensions,
    mobility: "any",
    requires: null,
    tags: ["strength"],
  },
  {
    name: "Standing Hip Abductions (gentle) (2 × 10 reps)",
    durationSec: null,
    video: V.hipAbductions,
    mobility: "any",
    requires: null,
    tags: ["strength", "balance"],
  },
  {
    name: "Gentle Hand & Wrist Stretches (5 min)",
    durationSec: 300,
    video: V.handWristStretches,
    mobility: "any",
    requires: null,
    tags: ["stretch"],
  },
  {
    name: "Light Walking in Place (5 min)",
    durationSec: 300,
    video: V.walkingInPlace,
    mobility: "any",
    requires: null,
    tags: ["cardio"],
  },
  {
    name: "Standing March with Arm Swing (2 min)",
    durationSec: 120,
    video: V.standingMarchArmSwing,
    mobility: "any",
    requires: null,
    tags: ["cardio", "balance"],
  },

  // Fallback / Cool-down 
  {
    name: "Light Stretching (5 min)",
    durationSec: 300,
    video: V.lightStretching,
    mobility: "any",
    requires: null,
    tags: ["stretch"],
  },
  {
    name: "Cool-down: Deep Breathing & Gentle Stretching (3 min)",
    durationSec: 180,
    video: V.cooldownBreathingStretch,
    mobility: "any",
    requires: null,
    tags: ["cooldown", "stretch"],
  },
  {
    name: "Cool-down: Seated Forward Bend (chair) (2 min)",
    durationSec: 120,
    video: V.cooldownSeatedForwardBend,
    mobility: "any",
    requires: null,
    tags: ["cooldown", "stretch"],
  },
];

/** Utilities */
const toLevel = (m?: string): MobilityLevel => {
  const s = (m || "").toLowerCase();
  return (["low", "medium", "high"].includes(s) ? s : "low") as MobilityLevel;
};
const normalizeEquip = (arr?: string[]): Equip[] =>
  (arr || []).filter(Boolean) as Equip[];
const normalizeConds = (arr?: string[]): Condition[] =>
  (arr || []).filter(Boolean) as Condition[];

// Rule engine
function buildPlan(profile: ProfileForm): Exercise[] {
  const mobility = toLevel(profile.mobility);
  const equipSet = new Set(normalizeEquip(profile.equipment));
  const conds = new Set(normalizeConds(profile.condition));

  const pick = (filter: (e: Exercise) => boolean) =>
    EXERCISES.filter(filter);

  // Warm-up
  const warmups = pick((e) => e.tags.includes("warmup"));

  // Base
  const base = pick(
    (e) =>
      e.mobility === mobility &&
      e.requires === null &&
      (e.tags.includes("cardio") ||
        e.tags.includes("strength") ||
        e.tags.includes("core") ||
        e.tags.includes("stretch"))
  );

  // Equipment suitable for mobility
  const equipmentBlock = pick(
    (e) => e.mobility === mobility && e.requires !== null && equipSet.has(e.requires)
  );

  // Combine
  let plan: Exercise[] = [];
  plan.push(...warmups);
  plan.push(...base.slice(0, 2));
  plan.push(...equipmentBlock.slice(0, 2));
  if (!plan.some((e) => e.tags.includes("core"))) {
    const coreCandidate = pick(
      (e) =>
        (e.mobility === mobility || e.mobility === "any") &&
        e.tags.includes("core") &&
        (e.requires === null || (e.requires && equipSet.has(e.requires)))
    )[0];
    if (coreCandidate) plan.push(coreCandidate);
  }

  // Condition rules
  if (conds.has("Knee Problems")) {
    plan = plan.filter((e) => !e.tags.includes("knee-load") && !e.tags.includes("hip-knee-flexion"));
    const kneeSafeAdds = pick(
      (e) =>
        (e.name.startsWith("Seated Leg Extensions") ||
          e.name.startsWith("Standing Hip Abductions")) &&
        (e.mobility === mobility || e.mobility === "any")
    ).slice(0, 2);
    for (const ex of kneeSafeAdds) if (!plan.some((p) => p.name === ex.name)) plan.push(ex);
  }

  if (conds.has("Heart Issues")) {
    plan = plan.filter((e) => !e.tags.includes("high-intensity"));
    plan = plan.filter((e) => !e.name.toLowerCase().includes("shoulder press"));
    if (!plan.some((e) => e.tags.includes("cardio"))) {
      const gentleCardio =
        pick((e) => e.tags.includes("cardio") && (e.mobility === mobility || e.mobility === "any"))[0];
      if (gentleCardio) plan.push(gentleCardio);
    }
  }

  if (conds.has("Arthritis")) {
    const withoutGripHeavy = plan.filter((e) => !e.tags.includes("grip-heavy"));
    if (withoutGripHeavy.length < plan.length) {
      const alt =
        pick(
          (e) =>
            e.tags.includes("strength") &&
            !e.tags.includes("grip-heavy") &&
            (e.mobility === mobility || e.mobility === "any") &&
            (e.requires === null || (e.requires && equipSet.has(e.requires)))
        )[0];
      if (alt) withoutGripHeavy.push(alt);
    }
    plan = withoutGripHeavy;
    const handWrist = pick((e) => e.name.startsWith("Gentle Hand & Wrist Stretches"))[0];
    if (handWrist && !plan.some((p) => p.name === handWrist.name)) plan.push(handWrist);
  }

  if (conds.has("Diabetes")) {
    const diabetesAdds = pick(
      (e) =>
        (e.name.startsWith("Light Walking in Place") ||
          e.name.startsWith("Standing March with Arm Swing")) &&
        (e.mobility === mobility || e.mobility === "any")
    ).slice(0, 2);
    diabetesAdds.forEach((ex) => {
      if (!plan.some((p) => p.name === ex.name)) plan.push(ex);
    });
  }

  // Fallback
  if (plan.length < 4) {
    const fallback = pick((e) => e.name.startsWith("Light Stretching"))[0];
    if (fallback) plan.push(fallback);
  }

  // Cool-down
  const cooldowns = pick((e) => e.tags.includes("cooldown"));
  plan.push(...cooldowns);

  // De-dupe
  const seen = new Set<string>();
  const deduped: Exercise[] = [];
  for (const e of plan) {
    if (!seen.has(e.name)) {
      deduped.push(e);
      seen.add(e.name);
    }
  }
  return deduped;
}

export default function WorkoutPage() {
  const { username, refresh } = useLocalSearchParams();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileForm | null>(null);
  const [workouts, setWorkouts] = useState<Exercise[]>([]);
  const [phase, setPhase] = useState<"plan" | "parq" | "execution" | "done">("plan");
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { height } = useWindowDimensions();
  const videoHeight = Math.min(Math.max(260, Math.floor(height * 0.50)), 520);

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };
  const handleBackPhase = () => {
    if (phase === "execution") {
      clearTimer();
      setTimeLeft(null);
      setPhase("parq");
      return;
    }
    if (phase === "parq") {
      setPhase("plan");
      return;
    }
    router.back();
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phase === "parq" || phase === "execution") {
        handleBackPhase();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [phase]);

  // Retrieve profile
  const fetchProfile = async () => {
    try {
      const res = await fetch(`http://10.110.161.171:3000/profile/${username}`);
      if (!res.ok) {
        setProfile(null);
        setWorkouts([]);
        return;
      }
      const data = await res.json();

      const isEmpty =
        !data ||
        (!data.name &&
          !data.age &&
          !data.gender &&
          !data.mobility &&
          (!data.condition || data.condition.length === 0) &&
          (!data.equipment || data.equipment.length === 0));

      if (isEmpty) {
        setProfile(null);
        setWorkouts([]);
      } else {
        setProfile(data);
        const plan = buildPlan(data);
        setWorkouts(plan);
        saveWorkoutsToDB(plan.map((e) => e.name));
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setProfile(null);
      setWorkouts([]);
    }
  };

  useEffect(() => {
    if (username) fetchProfile();
  }, [username, refresh]);

  // Save workouts
  const saveWorkoutsToDB = async (planNames: string[]) => {
    try {
      await fetch(`http://10.110.161.171:3000/workouts/${username}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workouts: planNames }),
      });
    } catch (err) {
      console.error("❌ Error saving workouts:", err);
    }
  };

  // Save progress
  const saveProgressToDB = async () => {
    try {
      await fetch(`http://10.110.161.171:3000/progress/${username}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutsCompleted: workouts.length,
          details: workouts.map((e) => e.name),
        }),
      });
      router.push({
        pathname: "/(tabs)/progress",
        params: { refresh: Date.now().toString(), username },
      });
    } catch (err) {
      console.error("❌ Error saving progress:", err);
    }
  };

  // PARQ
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

  const handleParqSubmit = () => {
    const hasYes = Object.values(answers).includes("Yes");
    if (hasYes) {
      Alert.alert("Warning", "Please consult your doctor before starting exercise.");
    } else if (Object.keys(answers).length < questions.length) {
      Alert.alert("Incomplete", "Please answer all questions before continuing.");
    } else {
      setPhase("execution");
      setCurrentIndex(0);
      Speech.speak("Workout starting now!");
    }
  };

  // Timer and voice during execution
  useEffect(() => {
    if (phase === "execution" && workouts.length > 0) {
      const currentExercise = workouts[currentIndex];
      Speech.speak(`Next exercise: ${currentExercise.name}`, { rate: 0.9 });

      if (typeof currentExercise.durationSec === "number" && currentExercise.durationSec > 0) {
        startTimer(currentExercise.durationSec);
      } else {
        clearTimer();
        setTimeLeft(null);
      }
    }
  }, [phase, currentIndex]);

  const startTimer = (seconds: number) => {
    clearTimer();
    setTimeLeft(seconds);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev && prev > 1) {
          return prev - 1;
        } else {
          clearTimer();
          Speech.speak("Time is up. Well done!");
          return null;
        }
      });
    }, 1000);
  };

  const handleNext = () => {
    if (currentIndex < workouts.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setPhase("done");
      Speech.speak("Congratulations, you have completed your workout!");
      saveProgressToDB();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const handleRestart = () => {
    setPhase("plan");
    setAnswers({});
  };

  return (
    <PageLayout>
      <Text style={styles.title}>Workout</Text>

      {/* Back button in PARQ and execution */}
      {(phase === "parq" || phase === "execution") && (
        <View style={styles.backBar}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBackPhase}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.backPhaseLabel}>
            {phase === "parq" ? "PAR-Q" : "Execution"}
          </Text>
          <View style={{ width: 64 }} />
        </View>
      )}

      {/* Plan */}
      {phase === "plan" && (
        <View>
          {profile ? (
            <View style={styles.card}>
              <Text style={styles.subtitle}>👤 Profile Summary</Text>
              <Text>Name: {profile.name}</Text>
              <Text>Age: {profile.age}</Text>
              <Text>Gender: {profile.gender}</Text>
              <Text>
                Conditions: {profile.condition?.length > 0 ? profile.condition.join(", ") : "None"}
              </Text>
              <Text>Mobility: {profile.mobility}</Text>
              <Text>
                Equipment: {profile.equipment?.length > 0 ? profile.equipment.join(", ") : "None"}
              </Text>

              <Text style={styles.exerciseTitle}>📝 Recommended Exercises:</Text>
              {workouts.map((w, i) => (
                <Text key={i} style={styles.exercise}>• {w.name}</Text>
              ))}
            </View>
          ) : (
            <View style={{ alignItems: "center" }}>
              <Text style={styles.noProfile}>
                ⚠️ No profile found in database. Please complete your profile.
              </Text>
              <TouchableOpacity
                style={[styles.button, styles.profileButton]}
                onPress={() => router.push(`/profile?username=${username}`)}
              >
                <Text style={styles.buttonText}>Go to Profile</Text>
              </TouchableOpacity>
            </View>
          )}

          {profile && (
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={() => setPhase("parq")}
            >
              <Text style={styles.buttonText}>Start Workout →</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* PARQ */}
      {phase === "parq" && (
        <View>
          <Text style={styles.subtitle}>PAR-Q+ Health Check</Text>
          {questions.map((q, i) => (
            <View key={i} style={styles.questionBox}>
              <Text style={styles.question}>{q}</Text>
              <View style={styles.answerRow}>
                <TouchableOpacity
                  style={[styles.answerButton, answers[q] === "Yes" && styles.selectedYes]}
                  onPress={() => handleAnswer(q, "Yes")}
                >
                  <Text style={[styles.answerText, answers[q] === "Yes" && styles.answerTextSelected]}>
                    Yes
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.answerButton, answers[q] === "No" && styles.selectedNo]}
                  onPress={() => handleAnswer(q, "No")}
                >
                  <Text style={[styles.answerText, answers[q] === "No" && styles.answerTextSelected]}>
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <TouchableOpacity style={styles.button} onPress={handleParqSubmit}>
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Execution */}
      {phase === "execution" && workouts.length > 0 && (
        <View style={styles.execWrap}>
          <Text style={styles.exercise}>
            {currentIndex + 1}/{workouts.length}: {workouts[currentIndex].name}
          </Text>

          {!!workouts[currentIndex].video && (
            <Video
              source={
                typeof workouts[currentIndex].video === "number"
                  ? workouts[currentIndex].video
                  : { uri: workouts[currentIndex].video }
              }
              resizeMode="contain"
              shouldPlay
              useNativeControls
              isMuted
              isLooping
              style={[styles.video, { height: videoHeight }]}
            />
          )}

          {timeLeft !== null && (
            <Text style={styles.timer}>
              ⏳ Time left: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </Text>
          )}

          <View style={[styles.controls, styles.controlsBottom]}>
            <TouchableOpacity
              style={[styles.button, currentIndex === 0 && styles.disabled]}
              disabled={currentIndex === 0}
              onPress={handlePrev}
            >
              <Text style={styles.buttonText}>Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleNext}>
              <Text style={styles.buttonText}>
                {currentIndex === workouts.length - 1 ? "Finish" : "Next"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Workout completed */}
      {phase === "done" && (
        <View style={styles.centered}>
          <Text style={styles.completed}>🎉 Workout Completed!</Text>
          <TouchableOpacity style={[styles.button, styles.restartButton]} onPress={handleRestart}>
            <Text style={styles.buttonText}>Back To Home</Text>
          </TouchableOpacity>
        </View>
      )}
    </PageLayout>
  );
}


const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  subtitle: { fontSize: 18, fontWeight: "600", marginBottom: 10 },
  exerciseTitle: { marginTop: 15, fontSize: 16, fontWeight: "bold" },
  exercise: { fontSize: 16, marginBottom: 5, textAlign: "left" },
  video: { width: "100%", height: 200, borderRadius: 12, marginVertical: 10, backgroundColor: "black" },
  noProfile: { fontSize: 16, color: "red", textAlign: "center", marginVertical: 20 },
  button: { marginVertical: 10, padding: 15, borderRadius: 12, alignItems: "center", backgroundColor: "#3B82F6" },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  startButton: { backgroundColor: "#2563EB" },
  restartButton: { backgroundColor: "#10B981" },
  profileButton: { backgroundColor: "#F59E0B" },
  disabled: { backgroundColor: "#A5B4FC" },
  controls: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  questionBox: { marginBottom: 20 },
  question: { fontSize: 16, marginBottom: 10 },
  answerRow: { flexDirection: "row", justifyContent: "space-between" },
  answerButton: { flex: 1, padding: 12, marginHorizontal: 5, borderWidth: 1, borderRadius: 8, alignItems: "center", backgroundColor: "#E5E7EB", borderColor: "#9CA3AF" },
  selectedYes: { backgroundColor: "#10B981", borderColor: "#065F46" },
  selectedNo: { backgroundColor: "#EF4444", borderColor: "#991B1B" },
  answerText: { fontSize: 16, color: "#374151", fontWeight: "bold" },
  answerTextSelected: { color: "white" },
  timer: { fontSize: 18, fontWeight: "bold", color: "#EF4444", textAlign: "center", marginVertical: 10 },
  completed: { fontSize: 22, fontWeight: "bold", color: "green", marginBottom: 20 },
  centered: { alignItems: "center", justifyContent: "center", marginTop: 30 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },

  // Back bar styles
  backBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },
  backText: { fontSize: 16, fontWeight: "600", color: "#111827" },
  backPhaseLabel: { fontSize: 16, fontWeight: "700", color: "#374151" },

  // make execution section fill space and pin controls to bottom
  execWrap: { flex: 1 },
  controlsBottom: { marginTop: "auto" },
});
