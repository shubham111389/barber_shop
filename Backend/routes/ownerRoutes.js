import { Router } from "express";
import * as owner from "../controllers/ownerController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/dashboard", protect, authorize("owner", "admin"), asyncHandler(owner.dashboard));

export default router;
