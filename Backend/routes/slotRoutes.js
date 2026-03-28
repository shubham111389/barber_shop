import { Router } from "express";
import * as slot from "../controllers/slotController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/generate", protect, authorize("owner", "admin"), asyncHandler(slot.generateSlots));
router.get("/:shopId", asyncHandler(slot.getSlots));
router.patch("/:id", protect, authorize("owner", "admin"), asyncHandler(slot.updateSlot));

export default router;
