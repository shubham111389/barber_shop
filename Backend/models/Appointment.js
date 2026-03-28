import mongoose from "mongoose";

const STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
  "rejected",
];

const appointmentSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "BarberShop", required: true },
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: "Barber", required: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
    status: { type: String, enum: STATUSES, default: "pending" },
    price: { type: Number, required: true },
    notes: { type: String, default: "" },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", default: null },
    cancelledBy: { type: String, enum: ["customer", "owner", "system", null], default: null },
    rescheduleOf: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
  },
  { timestamps: true }
);

appointmentSchema.index({ customerId: 1, createdAt: -1 });
appointmentSchema.index({ shopId: 1, createdAt: -1 });
appointmentSchema.index({ barberId: 1, createdAt: -1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ "slotId": 1 });

export const Appointment = mongoose.model("Appointment", appointmentSchema);
export { STATUSES };
