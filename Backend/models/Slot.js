import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "BarberShop", required: true },
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: "Barber", required: true },
    /** Calendar day in UTC (start of day) */
    date: { type: Date, required: true },
    /** Minutes from midnight (local shop day stored as UTC date + offset handled in service layer) */
    startMinutes: { type: Number, required: true, min: 0, max: 24 * 60 },
    endMinutes: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    isBooked: { type: Boolean, default: false },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
    },
    /** Soft lock for concurrent checkout (optional TTL in app) */
    lockedUntil: { type: Date, default: null },
    lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

slotSchema.index({ shopId: 1, date: 1 });
slotSchema.index({ barberId: 1, date: 1 });
slotSchema.index({ barberId: 1, date: 1, startMinutes: 1 }, { unique: true });
slotSchema.index({ isBooked: 1, date: 1 });

export const Slot = mongoose.model("Slot", slotSchema);
