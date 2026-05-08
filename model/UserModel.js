import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
});

// Ensure the model name matches refs used across the codebase ("User")
const userModel = mongoose.models.User || mongoose.model("User", userSchema);

export default userModel;
