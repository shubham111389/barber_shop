import { Notification } from "../models/Notification.js";
import { BarberShop } from "../models/BarberShop.js";

export async function notifyUser(userId, { title, body, type = "system", relatedId, relatedType }) {
  return Notification.create({
    userId,
    title,
    body,
    type,
    relatedId,
    relatedType,
  });
}

export async function notifyBookingParticipants(appointment, event) {
  const { customerId, shopId } = appointment;
  const messages = {
    created: { title: "Booking created", body: "Your appointment request was submitted." },
    confirmed: { title: "Booking confirmed", body: "Your appointment has been confirmed." },
    rejected: { title: "Booking rejected", body: "Your appointment was rejected." },
    cancelled: { title: "Booking cancelled", body: "An appointment was cancelled." },
    completed: { title: "Booking completed", body: "Your appointment is marked completed." },
  };
  const m = messages[event] || messages.created;
  await notifyUser(customerId, {
    title: m.title,
    body: m.body,
    type: "booking",
    relatedId: appointment._id,
    relatedType: "Appointment",
  });
  const shop = await BarberShop.findById(shopId).lean();
  if (shop?.ownerId) {
    await notifyUser(shop.ownerId, {
      title: "Shop booking update",
      body: m.body,
      type: "booking",
      relatedId: appointment._id,
      relatedType: "Appointment",
    });
  }
}
