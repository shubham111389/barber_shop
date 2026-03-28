import { Router } from "express";
import * as review from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/:shopId", asyncHandler(review.listReviews));
router.post("/", protect, asyncHandler(review.createReview));

export default router;
