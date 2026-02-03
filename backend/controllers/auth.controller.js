import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User, RefreshToken } from "../models/index.js";

/* ------------------ HELPERS ------------------ */

// POST /api/auth/signup
// */
export const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: role || "ENGINEER", // default role
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};
const generateAccessToken = (user) => {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/* ------------------ LOGIN ------------------ */
/*
POST /api/auth/login
*/
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = crypto.randomBytes(40).toString("hex");

    await RefreshToken.create({
      userId: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    res.status(200).json({
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

/* ------------------ REFRESH TOKEN ------------------ */
/*
POST /api/auth/refresh
*/
export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    const tokenDoc = await RefreshToken.findOne({
      tokenHash: hashToken(refreshToken),
      revoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(tokenDoc.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // rotate token
    tokenDoc.revoked = true;
    await tokenDoc.save();

    const newRefreshToken = crypto.randomBytes(40).toString("hex");

    await RefreshToken.create({
      userId: user._id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const newAccessToken = generateAccessToken(user);

    res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    next(err);
  }
};

/* ------------------ LOGOUT (SINGLE DEVICE) ------------------ */
/*
POST /api/auth/logout
*/
export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await RefreshToken.updateOne(
        { tokenHash: hashToken(refreshToken) },
        { revoked: true }
      );
    }

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
};

/* ------------------ LOGOUT ALL DEVICES ------------------ */
/*
POST /api/auth/logout-all
*/
export const logoutAll = async (req, res, next) => {
  try {
    await RefreshToken.updateMany(
      { userId: req.user.id },
      { revoked: true }
    );

    res.json({ message: "Logged out from all devices" });
  } catch (err) {
    next(err);
  }
};

/* ------------------ GET CURRENT USER ------------------ */
/*
GET /api/auth/me
*/
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    res.json(user);
  } catch (err) {
    next(err);
  }
};
