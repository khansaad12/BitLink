import express from "express";
import getUrlAnalytics  from "../controllers/analytics.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

router.get("/analytics/:shortCode", authMiddleware, getUrlAnalytics);

export default router;