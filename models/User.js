import mongoose from "mongoose";
import { type } from "os";
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  idCard: {
    type: String,
    required: true,
    unique: true,
  },
  image: {
    type: String,
  },
  classYear: {
    type: String,
    required: true,
  },
  status: {
    type: Boolean,
    default: false,
  },
});
export const User = mongoose.model("user", userSchema);
