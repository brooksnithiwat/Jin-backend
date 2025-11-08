import express from "express";
import { auth } from "../middleware/auth.js";
import multer from "multer";
import * as userV2Controller from "../controllers/userV2Controller.js";

const router = express.Router();
const uploadAvatar = multer({ dest: "uploads/avatar" }).single("avatar");

router.patch("/me/v2", auth, userV2Controller.patchMeV2);
router.post("/me/avatar/v2", auth, uploadAvatar, userV2Controller.postAvatarV2);

export default router;
