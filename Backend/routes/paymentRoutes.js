import { Router } from "express";
import * as pay from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/", protect, asyncHandler(pay.createPayment));
router.post("/verify-razorpay", protect, asyncHandler(pay.verifyRazorpay));

export default router;
