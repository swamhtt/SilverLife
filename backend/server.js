const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/silverlife", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// User Schema
const userSchema = new mongoose.Schema(
  {
    username: { type: String, unique: true },
    password: String,
    name: String,
    age: String,
    gender: String,
    condition: [String],
    mobility: String,
    equipment: [String],
    workouts: [String],
    progress: [
      {
        date: { type: Date, default: Date.now },
        workoutsCompleted: Number,
        details: [String],
      },
    ],
  },
  { versionKey: false }
);

const User = mongoose.model("User", userSchema);

// AUTH ROUTES 

// Register
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const user = new User({ username, password });
    await user.save();

    res.json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Error in /register:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username, password });
    if (!user) {
      return res.status(400).json({ message: "Invalid username or password" });
    }

    res.json({ message: "Login successful" });
  } catch (err) {
    console.error("Error in /login:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PROFILE ROUTES

// Get profile
app.get("/profile/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...profile } = user.toObject();
    res.json(profile);
  } catch (err) {
    console.error("Error in GET /profile:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Save or update profile
app.post("/profile/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const profileData = req.body;

    const user = await User.findOneAndUpdate(
      { username },
      { $set: profileData },
      { new: true, upsert: true }
    );

    console.log("✅ Updated user:", user);
    res.json({ message: "Profile saved successfully", profile: user });
  } catch (err) {
    console.error("Error in POST /profile:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// WORKOUT ROUTES 

// Save workouts
app.post("/workouts/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const { workouts } = req.body;

    const user = await User.findOneAndUpdate(
      { username },
      { $set: { workouts } },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Workouts saved successfully", workouts: user.workouts });
  } catch (err) {
    console.error("Error saving workouts:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get workouts
app.get("/workouts/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ workouts: user.workouts || [] });
  } catch (err) {
    console.error("Error in GET /workouts:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PROGRESS ROUTES

// Save progress (append a new session)
app.post("/progress/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const { workoutsCompleted, details } = req.body;

    const user = await User.findOneAndUpdate(
      { username },
      {
        $push: {
          progress: {
            date: new Date(),
            workoutsCompleted,
            details,
          },
        },
      },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Progress saved successfully", progress: user.progress });
  } catch (err) {
    console.error("Error saving progress:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get progress
app.get("/progress/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ progress: user.progress || [] });
  } catch (err) {
    console.error("Error in GET /progress:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://192.168.1.8:${PORT}`);
});
