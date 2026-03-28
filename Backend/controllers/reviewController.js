import { Review } from "../models/Review.js";
import { Appointment } from "../models/Appointment.js";
import { AppError } from "../utils/AppError.js";

export async function createReview(req, res) {
  const { shopId, barberId, appointmentId, rating, comment } = req.body;

  if (appointmentId) {
    const appt = await Appointment.findById(appointmentId);
    if (!appt) throw new AppError("Appointment not found", 404);
    if (String(appt.customerId) !== String(req.user._id)) {
      throw new AppError("Forbidden", 403);
    }
    if (appt.status !== "completed") {
      throw new AppError("Can only review completed appointments", 400);
    }
  }

  const review = await Review.create({
    userId: req.user._id,
    shopId,
    barberId: barberId || null,
    appointmentId: appointmentId || null,
    rating,
    comment: comment || "",
  });
  res.status(201).json({ success: true, data: review });
}

export async function listReviews(req, res) {
  const { shopId } = req.params;
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const [data, total] = await Promise.all([
    Review.find({ shopId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(Number(limit), 100))
      .populate("userId", "name avatar")
      .lean(),
    Review.countDocuments({ shopId }),
  ]);
  res.json({ success: true, data, total, page: Number(page) });
}
