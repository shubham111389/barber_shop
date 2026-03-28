import { Router } from "express";
import * as svc from "../controllers/serviceController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/:shopId", asyncHandler(svc.listServicesByShop));
router.post("/", protect, authorize("owner", "admin"), asyncHandler(svc.createService));
router.put("/:id", protect, authorize("owner", "admin"), asyncHandler(svc.updateService));

export default router;
