// src/routes/auth.js
import express from "express";
import { upload } from "../middleware/upload.js";
import * as authController from "../controllers/authController.js";

const router = express.Router();

router.post(
  "/register",
  upload.fields([
    { name: "studentCard", maxCount: 1 },
    { name: "employeeCard", maxCount: 1 },
  ]),
  authController.register
);

router.post("/login", authController.login);
router.get("/logout", authController.logout);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

export default router;
