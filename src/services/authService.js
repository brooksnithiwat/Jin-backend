import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

export async function register({ email, password, displayName, role, files }) {
  if (!email || !password) {
    const err = new Error("email and password required");
    err.status = 400;
    throw err;
  }

  const exists = await User.findOne({ email });
  if (exists) {
    const err = new Error("Email already exists");
    err.status = 409;
    throw err;
  }

  if ((role || "Student") === "Student" && !email.endsWith("@kmutt.ac.th")) {
    const err = new Error("Student must use @kmutt.ac.th");
    err.status = 400;
    throw err;
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = await User.create({
    email,
    password: hashed,
    displayName,
    role: role || "Student",
    studentCardUrl: files?.studentCard?.[0]?.path,
    employeeCardUrl: files?.employeeCard?.[0]?.path,
    status: "pending",
  });

  return {
    message: "User registered. Waiting for approval.",
    user: { _id: user._id, email, displayName, role: user.role },
  };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error("Email or password incorrect");
    err.status = 401;
    throw err;
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    const err = new Error("Email or password incorrect");
    err.status = 401;
    throw err;
  }

  if (user.status !== "approved") {
    const err = new Error("Account not approved yet");
    err.status = 403;
    throw err;
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  return {
    message: "Login success",
    token,
    user: { _id: user._id, email, displayName: user.displayName, role: user.role },
  };
}

export async function forgotPassword({ email }) {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error("Email not found");
    err.status = 404;
    throw err;
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 mins
  await user.save();

  return { message: "Reset token created. (Use in /auth/reset-password)", token: resetToken };
}

export async function resetPassword({ token, newPassword }) {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    const err = new Error("Invalid or expired token");
    err.status = 400;
    throw err;
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return { message: "Password reset complete ✅" };
}
