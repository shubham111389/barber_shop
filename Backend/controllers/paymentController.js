import { Payment } from "../models/Payment.js";
import { env } from "../config/env.js";
import {
  createMockPayment,
  createRazorpayOrder,
  verifyRazorpaySignature,
} from "../services/paymentService.js";
import { AppError } from "../utils/AppError.js";

export async function createPayment(req, res) {
  const { appointmentId, amount, provider = "mock" } = req.body;

  if (provider === "razorpay") {
    const { payment, order } = await createRazorpayOrder({
      userId: req.user._id,
      appointmentId,
      amount,
    });
    return res.status(201).json({
      success: true,
      data: {
        payment,
        razorpayOrderId: order?.id,
        keyId: env.razorpayKeyId,
        amount: order?.amount,
        currency: order?.currency,
      },
    });
  }

  const payment = await createMockPayment({
    userId: req.user._id,
    appointmentId,
    amount,
  });
  res.status(201).json({ success: true, data: payment });
}

export async function verifyRazorpay(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    throw new AppError("Invalid signature", 400);
  }
  const payment = await Payment.findOne({ providerOrderId: razorpay_order_id });
  if (!payment) throw new AppError("Payment not found", 404);
  payment.status = "captured";
  payment.providerPaymentId = razorpay_payment_id;
  await payment.save();
  res.json({ success: true, data: payment });
}
