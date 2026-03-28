import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const ROLES = ["customer", "owner", "barber", "admin"];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    role: { type: String, enum: ROLES, default: "customer" },
    avatar: { type: String },
    /** Set when role is barber — links to Barber document */
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: "Barber", default: null },
    /** Optional: primary shop for barber quick lookup */
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "BarberShop", default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model("User", userSchema);
export { ROLES };
