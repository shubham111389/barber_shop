import { Router } from "express";
import * as shop from "../controllers/shopController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(shop.listShops));
router.get("/:id", asyncHandler(shop.getShop));
router.post("/", protect, authorize("owner", "admin"), asyncHandler(shop.createShop));
router.put("/:id", protect, authorize("owner", "admin"), asyncHandler(shop.updateShop));

export default router;
