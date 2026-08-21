import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { setAuthCookie, signToken } from "../utils/jwt.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email
  };
}

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    return next(new AppError("Name, email and password are required", 400));
  }

  if (password.length < 8) {
    return next(new AppError("Password must be at least 8 characters", 400));
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    return next(new AppError("Email is already registered", 409));
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword
  });

  setAuthCookie(res, signToken(user._id.toString()));

  res.status(201).json({
    success: true,
    user: publicUser(user)
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return next(new AppError("Email and password are required", 400));
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  const matches = await bcrypt.compare(password, user.password);

  if (!matches) {
    return next(new AppError("Invalid email or password", 401));
  }

  setAuthCookie(res, signToken(user._id.toString()));

  res.json({
    success: true,
    user: publicUser(user)
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/"
  });

  res.json({ success: true, message: "Logged out successfully" });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
