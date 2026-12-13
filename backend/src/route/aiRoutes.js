import express from "express";
import { createResume, getAIStatus } from "../controller/aiResumeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/status", getAIStatus);
router.post("/resume", protect, createResume);

export { router as aiRouter };
