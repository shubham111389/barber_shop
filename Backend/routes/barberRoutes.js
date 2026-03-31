import { Router } from "express";
import * as barber from "../controllers/barberController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/:shopId", asyncHandler(barber.listBarbersByShop));
router.post("/", protect, authorize("owner", "admin"), asyncHandler(barber.createBarber));
router.put("/:id", protect, authorize("owner", "admin"), asyncHandler(barber.updateBarber));

export default router;

/*new changes*/
