import { Appointment } from "../models/Appointment.js";
import { BarberShop } from "../models/BarberShop.js";
import { Barber } from "../models/Barber.js";
import {
  createBookingSafe,
  cancelAppointment,
  rescheduleAppointment,
  updateAppointmentStatus,
} from "../services/bookingService.js";
import { emitBookingUpdate, emitSlotUpdate } from "../services/socketService.js";
import { AppError } from "../utils/AppError.js";

export async function createBooking(req, res) {
  const { slotId, serviceId, notes } = req.body;
  const appointment = await createBookingSafe({
    customerId: req.user._id,
    slotId,
    serviceId,
    notes,
  });
  const shopRef = appointment.shopId?._id || appointment.shopId;
  emitBookingUpdate(shopRef, {
    action: "created",
    appointmentId: appointment._id,
  });
  emitSlotUpdate(shopRef, { slotId: appointment.slotId?._id || appointment.slotId });
  res.status(201).json({ success: true, data: appointment });
}

export async function listUserBookings(req, res) {
  const { page = 1, limit = 20, status } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const q = { customerId: req.user._id };
  if (status) q.status = status;
  const [data, total] = await Promise.all([
    Appointment.find(q)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(Number(limit), 100))
      .populate("shopId", "name address")
      .populate("barberId", "displayName")
      .populate("serviceId", "name price durationMinutes")
      .populate("slotId")
      .lean(),
    Appointment.countDocuments(q),
  ]);
  res.json({ success: true, data, total, page: Number(page) });
}

export async function listOwnerBookings(req, res) {
  const { shopId, barberId, date, page = 1, limit = 20, status } = req.query;
  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.ownerId) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const q = { shopId };
  if (barberId) q.barberId = barberId;
  if (status) q.status = status;
  if (date) {
    const { Slot } = await import("../models/Slot.js");
    const { parseDateOnly } = await import("../services/slotService.js");
    const d = parseDateOnly(date);
    const slotIds = await Slot.find({ date: d }).distinct("_id");
    q.slotId = { $in: slotIds };
  }

  const [data, total] = await Promise.all([
    Appointment.find(q)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(Number(limit), 100))
      .populate("customerId", "name email phone")
      .populate("barberId", "displayName")
      .populate("serviceId", "name price")
      .populate("slotId")
      .lean(),
    Appointment.countDocuments(q),
  ]);
  res.json({ success: true, data, total, page: Number(page) });
}

export async function listBarberBookings(req, res) {
  const barber = await Barber.findOne({ userId: req.user._id });
  if (!barber) throw new AppError("Barber profile not found", 404);

  const { page = 1, limit = 20, status } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const q = { barberId: barber._id };
  if (status) q.status = status;

  const [data, total] = await Promise.all([
    Appointment.find(q)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(Number(limit), 100))
      .populate("customerId", "name email phone")
      .populate("shopId", "name")
      .populate("serviceId", "name price")
      .populate("slotId")
      .lean(),
    Appointment.countDocuments(q),
  ]);
  res.json({ success: true, data, total, page: Number(page) });
}

export async function updateBooking(req, res) {
  const { action, status, newSlotId, serviceId } = req.body;

  if (action === "cancel") {
    const appt = await cancelAppointment({
      appointmentId: req.params.id,
      user: req.user,
    });
    emitBookingUpdate(appt.shopId, { action: "cancelled", appointmentId: appt._id });
    return res.json({ success: true, data: appt });
  }

  if (action === "reschedule") {
    const appt = await rescheduleAppointment({
      appointmentId: req.params.id,
      user: req.user,
      newSlotId,
      serviceId,
    });
    emitBookingUpdate(appt.shopId?._id || appt.shopId, {
      action: "rescheduled",
      appointmentId: appt._id,
    });
    return res.json({ success: true, data: appt });
  }

  if (status) {
    const appt = await updateAppointmentStatus({
      appointmentId: req.params.id,
      user: req.user,
      status,
    });
    emitBookingUpdate(appt.shopId, { action: status, appointmentId: appt._id });
    return res.json({ success: true, data: appt });
  }

  throw new AppError("Provide action (cancel|reschedule) or status", 400);
}
