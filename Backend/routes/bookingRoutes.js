import { Router } from "express";
import * as booking from "../controllers/bookingController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/", protect, asyncHandler(booking.createBooking));
router.get("/user", protect, asyncHandler(booking.listUserBookings));
router.get("/owner", protect, asyncHandler(booking.listOwnerBookings));
router.get("/barber", protect, asyncHandler(booking.listBarberBookings));
router.put("/:id", protect, asyncHandler(booking.updateBooking));

export default router;
