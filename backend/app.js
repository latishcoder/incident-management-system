import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import express from "express";
import incidentRoutes from "./routes/incident.routes.js";

const app = express();
dotenv.config();

app.use(cors());
app.use(express.json()); // 🔥 REQUIRED

app.use("/api/auth", authRoutes);
app.use("/api/auth/me", authRoutes);
app.use("/api/auth/incidents", incidentRoutes);
app.use((req, res, next) => {
  console.log("HIT:", req.method, req.url);
  next();
});

// test route
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/incident_management";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected (local)");
    app.listen(PORT, () => {
      console.log(`Server running locally on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });
