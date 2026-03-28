import mongoose from "mongoose";

const barberShopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    address: { type: String, required: true },
    city: { type: String, trim: true },
    phone: { type: String, trim: true },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    /** GeoJSON Point — coordinates: [longitude, latitude] */
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: (v) => Array.isArray(v) && v.length === 2,
      },
    },
    images: [{ type: String }],
    /** Default slot step for auto-generation (minutes) */
    slotDurationMinutes: { type: Number, default: 30 },
    openingHours: {
      mon: { open: String, close: String, closed: { type: Boolean, default: false } },
      tue: { open: String, close: String, closed: { type: Boolean, default: false } },
      wed: { open: String, close: String, closed: { type: Boolean, default: false } },
      thu: { open: String, close: String, closed: { type: Boolean, default: false } },
      fri: { open: String, close: String, closed: { type: Boolean, default: false } },
      sat: { open: String, close: String, closed: { type: Boolean, default: false } },
      sun: { open: String, close: String, closed: { type: Boolean, default: false } },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

barberShopSchema.index({ location: "2dsphere" });
barberShopSchema.index({ ownerId: 1 });
barberShopSchema.index({ name: "text", city: "text", address: "text" });
barberShopSchema.index({ createdAt: -1 });

export const BarberShop = mongoose.model("BarberShop", barberShopSchema);
