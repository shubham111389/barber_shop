import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "BarberShop", required: true },
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: "Barber", default: null },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ shopId: 1, createdAt: -1 });
reviewSchema.index(
  { appointmentId: 1 },
  { unique: true, sparse: true }
);

export const Review = mongoose.model("Review", reviewSchema);
