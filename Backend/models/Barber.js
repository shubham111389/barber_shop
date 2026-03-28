import mongoose from "mongoose";

const barberSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "BarberShop", required: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, default: "" },
    specialties: [{ type: String }],
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

barberSchema.index({ shopId: 1 });
barberSchema.index({ userId: 1 }, { unique: true });
barberSchema.index({ shopId: 1, isActive: 1 });

export const Barber = mongoose.model("Barber", barberSchema);
