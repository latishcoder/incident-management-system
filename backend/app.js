import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import incidentRoutes from "./routes/incident.routes.js";

dotenv.config();

const app = express();

/* ===================== MIDDLEWARE ===================== */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// 🔥 Body parsers (MUST be before routes)
app.use((req, res, next) => {
  // Only parse JSON when body is expected
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    express.json()(req, res, next);
  } else {
    next();
  }
});

app.use(express.urlencoded({ extended: true }));

/* ===================== ROUTES ===================== */
app.use("/api/auth", authRoutes);          // login, signup, /me
app.use("/api/incidents", incidentRoutes); // incidents, logs, status

/* ===================== HEALTH CHECK ===================== */
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

/* ===================== ERROR HANDLER ===================== */
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

/* ===================== SERVER ===================== */
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/incident_management";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected (local)");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });
