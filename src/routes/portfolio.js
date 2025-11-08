// src/routes/portfolio.js
import express from "express";
import { auth, allowRoles } from "../middleware/auth.js";
import * as portfolioController from "../controllers/portfolioController.js";

const router = express.Router();

/* Sprint 1 */
router.post("/", auth, portfolioController.createPortfolio);

router.get("/mine", auth, portfolioController.getMine);

router.put("/:id/visibility", auth, portfolioController.updateVisibility);

/* Sprint 3 */
router.get(
  "/review/pending",
  auth,
  allowRoles("AdvisorAdmin", "SuperAdmin"),
  portfolioController.listPending
);

router.post("/:id/review/approve", auth, allowRoles("AdvisorAdmin"), portfolioController.advisorApprove);
router.post("/:id/review/reject", auth, allowRoles("AdvisorAdmin"), portfolioController.advisorReject);

router.post("/:id/final/approve", auth, allowRoles("SuperAdmin"), portfolioController.finalApprove);
router.post("/:id/final/reject", auth, allowRoles("SuperAdmin"), portfolioController.finalReject);

/* Sprint 4: public search & view */
router.get("/public", portfolioController.publicSearch);
router.get("/:id/public", portfolioController.getPublicById);

router.put("/:id/edit", auth, portfolioController.edit);
router.get("/user/:userId", portfolioController.getUserPortfolios);

export default router;
