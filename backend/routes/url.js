import express from "express";
import urlController from "../controllers/url.js";
import optionalAuth from "../middleware/optionalAuth.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

router.post("/create", optionalAuth, urlController.createUrl);
router.get("/my-urls", authMiddleware, urlController.getUserUrls);
router.post("/create-url", authMiddleware, urlController.createCustomUrl);
router.delete("/delete-url/:shortCode", authMiddleware, urlController.deleteUrl);
export default router;
