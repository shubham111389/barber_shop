import crypto from "crypto";
import Razorpay from "razorpay";
import { Payment } from "../models/Payment.js";
import { Appointment } from "../models/Appointment.js";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

export async function createMockPayment({ userId, appointmentId, amount }) {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new AppError("Appointment not found", 404);
  if (String(appt.customerId) !== String(userId)) {
    throw new AppError("Forbidden", 403);
  }

  const payment = await Payment.create({
    userId,
    appointmentId,
    amount,
    provider: "mock",
    status: "captured",
    providerOrderId: `mock_${Date.now()}`,
  });
  appt.paymentId = payment._id;
  await appt.save();
  return payment;
}

export async function createRazorpayOrder({ userId, appointmentId, amount }) {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    return createMockPayment({ userId, appointmentId, amount });
  }
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new AppError("Appointment not found", 404);
  if (String(appt.customerId) !== String(userId)) {
    throw new AppError("Forbidden", 403);
  }

  const rzp = new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });

  const order = await rzp.orders.create({
    amount: Math.round(amount * 100),
    currency: "INR",
    receipt: String(appointmentId),
  });

  const payment = await Payment.create({
    userId,
    appointmentId,
    amount,
    provider: "razorpay",
    status: "created",
    providerOrderId: order.id,
    raw: order,
  });

  return { payment, order };
}

export function verifyRazorpaySignature(orderId, paymentId, signature) {
  if (!env.razorpayKeySecret) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", env.razorpayKeySecret)
    .update(body)
    .digest("hex");
  return expected === signature;
}
