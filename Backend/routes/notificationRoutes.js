import { Router } from "express";
import * as n from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", protect, asyncHandler(n.listNotifications));
router.patch("/read", protect, asyncHandler(n.markRead));

export default router;
