const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  name: String,
  age: String,
  gender: String,
  condition: [String],
  mobility: String,
  equipment: [String],
  workouts: [String],
}, { versionKey: false }); // 👈 disables __v

module.exports = mongoose.model("User", UserSchema);
