// src/routes/user.js
import express from "express";
import { auth, allowRoles } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import * as userController from "../controllers/userController.js";

const router = express.Router();

router.get("/", auth, userController.getRoot);

router.get(
  "/pending",
  auth,
  allowRoles("AdvisorAdmin", "SuperAdmin"),
  userController.listPending
);

router.put("/:id/approve", auth, allowRoles("AdvisorAdmin", "SuperAdmin"), userController.approveUser);

router.get("/me", auth, userController.getMe);

router.put("/profile", auth, upload.single("profileImage"), userController.updateProfile);

export default router;
