import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { User } from "./models/User.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ------------------ MongoDB ------------------
mongoose
  .connect(
    "mongodb+srv://pranavshinde7965_db_user:pranav7965@mancon.mvr5rh5.mongodb.net/mancon"
  )
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ------------------ Cloudinary ------------------
cloudinary.config({
  cloud_name: "dew2xoivx",
  api_key: "859399762437558",
  api_secret: "2SqV3j4SQbVv3tOdb1N74mYhv0Q",
});

// ------------------ Multer ------------------
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ------------------ Test ------------------
app.get("/", (req, res) => {
  res.json({ message: "Server running" });
});
// app.get("/")

// ------------------ Login + Upload ------------------
app.post("/api/user/login", upload.single("image"), async (req, res) => {
  try {
    const { name, idCard, classYear, status } = req.body;

    // Check user
    const exist = await User.findOne({ idCard });
    if (exist) {
      return res.json({ success: false, message: "User already exists" });
    }

    let imageUrl = "";

    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "mancon_users" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        stream.end(req.file.buffer);
      });

      imageUrl = result.secure_url;
    }

    // Save in MongoDB
    const user = await User.create({
      name,
      idCard,
      classYear,
      status,
      image: imageUrl,
    });

    res.json({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/user/:id", async (req, res) => {
  const id = req.params.id;
  const user = await User.findOne({ idCard: id });
  if (!user) {
    return res.json({ message: "no data found", success: false });
  }

  res.json({ user });
});
app.put("/api/user/:id", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { idCard: req.params.id },
    { status: true },
    { new: true }
  );
  if (!user) {
    return res.json({ message: "user not found", success: false });
  }

  res.json({ success: true, user, success: true });
});
app.get("/api/user", async (req, res) => {
  const data = await User.find();
  if (!data) {
    return res.json({ message: "no user found", success: false });
  }
  res.json({ data });
});
app.get("/api/user/:id", async (req, res) => {
  const id = req.params.id;
  if (!id) {
    return res.json({ message: "no data found", success: false });
  }
  const user = await User.findOne({ idCard: id });

  res.json({ user });
});

// ------------------
app.listen(1000, () => {
  console.log("Server running on port 1000");
});
