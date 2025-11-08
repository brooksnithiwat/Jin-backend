// src/routes/portfolio.v2.js

/**
 * POST /api/portfolio/:id/v2/submit
 * ส่งงานจาก Draft/Rejected → Pending (ไม่มี body)
 * เงื่อนไข:
 *  - เจ้าของงานเท่านั้น
 *  - ต้องมีรูป ≥ 1
 */
import express from "express";
import { auth } from "../middleware/auth.js";
import { uploadPortfolioV2 } from "../middleware/upload.v2.js";
import * as portfolioV2Controller from "../controllers/portfolioV2Controller.js";

const router = express.Router();

router.post("/v2", auth, uploadPortfolioV2, portfolioV2Controller.createDraftV2);
router.post("/:id/v2/submit", auth, portfolioV2Controller.submitV2);

export default router;



