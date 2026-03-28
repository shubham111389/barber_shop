import mongoose from "mongoose";
import { Slot } from "../models/Slot.js";
import { Appointment } from "../models/Appointment.js";
import { Service } from "../models/Service.js";
import { Barber } from "../models/Barber.js";
import { AppError } from "../utils/AppError.js";
import { notifyBookingParticipants } from "./notificationService.js";

/**
 * Atomically book a slot and create appointment.
 * Prevents double booking via findOneAndUpdate with isBooked: false.
 */
export async function createBooking({
  customerId,
  slotId,
  serviceId,
  notes,
}) {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new AppError("Service not found", 404);
  }

  const slot = await Slot.findById(slotId);
  if (!slot) throw new AppError("Slot not found", 404);
  if (slot.isBooked) {
    throw new AppError("Slot is no longer available", 409);
  }
  if (String(slot.shopId) !== String(service.shopId)) {
    throw new AppError("Service does not belong to this shop", 400);
  }

  const barber = await Barber.findOne({
    _id: slot.barberId,
    shopId: service.shopId,
    isActive: true,
  });
  if (!barber) throw new AppError("Barber not available", 400);

  const session = await mongoose.startSession();
  let appointment;
  try {
    session.startTransaction();
    const locked = await Slot.findOneAndUpdate(
      {
        _id: slotId,
        isBooked: false,
      },
      {
        $set: {
          isBooked: true,
          lockedUntil: null,
          lockedBy: null,
        },
      },
      { new: true, session }
    );

    if (!locked) {
      throw new AppError("Slot just taken — pick another time", 409);
    }

    appointment = await Appointment.create(
      [
        {
          customerId,
          shopId: service.shopId,
          barberId: slot.barberId,
          serviceId: service._id,
          slotId: slot._id,
          status: "pending",
          price: service.price,
          notes: notes || "",
        },
      ],
      { session }
    );

    await Slot.findByIdAndUpdate(
      slotId,
      { $set: { appointmentId: appointment[0]._id } },
      { session }
    );

    await session.commitTransaction();
    appointment = appointment[0];
  } catch (e) {
    await session.abortTransaction();
    if (e instanceof AppError) throw e;
    if (e?.code === 11000) {
      throw new AppError("Duplicate booking prevented", 409);
    }
    throw e;
  } finally {
    session.endSession();
  }

  await notifyBookingParticipants(appointment, "created");
  return appointment.populate([
    { path: "shopId", select: "name address" },
    { path: "barberId", select: "displayName" },
    { path: "serviceId", select: "name durationMinutes price" },
    { path: "slotId" },
  ]);
}

export async function createBookingSafe(payload) {
  try {
    return await createBooking(payload);
  } catch (err) {
    if (
      err?.message?.includes("Transaction numbers are only allowed") ||
      err?.code === 20 ||
      err?.codeName === "IllegalOperation"
    ) {
      return createBookingFallback(payload);
    }
    throw err;
  }
}

async function createBookingFallback({ customerId, slotId, serviceId, notes }) {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new AppError("Service not found", 404);
  }

  const updated = await Slot.findOneAndUpdate(
    {
      _id: slotId,
      isBooked: false,
      shopId: service.shopId,
    },
    { $set: { isBooked: true, lockedUntil: null, lockedBy: null } },
    { new: true }
  );

  if (!updated) {
    throw new AppError("Slot just taken — pick another time", 409);
  }

  try {
    const appointment = await Appointment.create({
      customerId,
      shopId: service.shopId,
      barberId: updated.barberId,
      serviceId: service._id,
      slotId: updated._id,
      status: "pending",
      price: service.price,
      notes: notes || "",
    });
    await Slot.findByIdAndUpdate(updated._id, {
      $set: { appointmentId: appointment._id },
    });
    await notifyBookingParticipants(appointment, "created");
    return appointment.populate([
      { path: "shopId", select: "name address" },
      { path: "barberId", select: "displayName" },
      { path: "serviceId", select: "name durationMinutes price" },
      { path: "slotId" },
    ]);
  } catch (e) {
    await Slot.findByIdAndUpdate(slotId, {
      $set: { isBooked: false, appointmentId: null },
    });
    throw e;
  }
}

export async function cancelAppointment({ appointmentId, user, cancelledBy }) {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new AppError("Appointment not found", 404);

  const { BarberShop } = await import("../models/BarberShop.js");
  const shop = await BarberShop.findById(appt.shopId);
  const isCustomer = String(appt.customerId) === String(user._id);
  const isOwner = shop && String(shop.ownerId) === String(user._id);
  const barber = await Barber.findOne({ userId: user._id });
  const isBarber =
    barber && String(barber._id) === String(appt.barberId);

  if (!isCustomer && !isOwner && user.role !== "admin" && !isBarber) {
    throw new AppError("Forbidden", 403);
  }

  if (["completed", "cancelled"].includes(appt.status)) {
    throw new AppError("Cannot cancel this appointment", 400);
  }

  appt.status = "cancelled";
  appt.cancelledBy = cancelledBy || (isCustomer ? "customer" : "owner");
  await appt.save();
  await Slot.findByIdAndUpdate(appt.slotId, {
    $set: { isBooked: false, appointmentId: null },
  });
  await notifyBookingParticipants(appt, "cancelled");
  return appt;
}

export async function rescheduleAppointment({
  appointmentId,
  user,
  newSlotId,
  serviceId,
}) {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new AppError("Appointment not found", 404);
  if (String(appt.customerId) !== String(user._id) && user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
  if (["completed", "cancelled"].includes(appt.status)) {
    throw new AppError("Cannot reschedule this appointment", 400);
  }

  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) throw new AppError("Service not found", 404);
  if (String(service.shopId) !== String(appt.shopId)) {
    throw new AppError("Service must belong to the same shop", 400);
  }

  const newSlot = await Slot.findById(newSlotId);
  if (!newSlot) throw new AppError("Slot not found", 404);
  if (String(newSlot.shopId) !== String(appt.shopId)) {
    throw new AppError("Slot must belong to the same shop", 400);
  }
  if (String(newSlot._id) === String(appt.slotId)) {
    throw new AppError("Pick a different slot", 400);
  }

  const oldSlotId = appt.slotId;

  const taken = await Slot.findOneAndUpdate(
    { _id: newSlotId, isBooked: false },
    { $set: { isBooked: true, lockedUntil: null, lockedBy: null } },
    { new: true }
  );
  if (!taken) {
    throw new AppError("New slot is no longer available", 409);
  }

  try {
    await Slot.findByIdAndUpdate(oldSlotId, {
      $set: { isBooked: false, appointmentId: null },
    });
    appt.slotId = taken._id;
    appt.barberId = taken.barberId;
    appt.serviceId = service._id;
    appt.price = service.price;
    appt.status = "pending";
    await appt.save();
    await Slot.findByIdAndUpdate(taken._id, {
      $set: { appointmentId: appt._id },
    });
    await notifyBookingParticipants(appt, "created");
    return appt.populate([
      { path: "shopId", select: "name address" },
      { path: "barberId", select: "displayName" },
      { path: "serviceId", select: "name durationMinutes price" },
      { path: "slotId" },
    ]);
  } catch (e) {
    await Slot.findByIdAndUpdate(newSlotId, {
      $set: { isBooked: false, appointmentId: null },
    });
    await Slot.findByIdAndUpdate(oldSlotId, {
      $set: { isBooked: true, appointmentId: appt._id },
    });
    throw e;
  }
}

export async function updateAppointmentStatus({
  appointmentId,
  user,
  status,
}) {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new AppError("Appointment not found", 404);

  const { BarberShop } = await import("../models/BarberShop.js");
  const shop = await BarberShop.findById(appt.shopId);
  const isOwner = shop && String(shop.ownerId) === String(user._id);
  const barber = await Barber.findOne({ userId: user._id });
  const isBarber =
    barber && String(barber._id) === String(appt.barberId);

  if (!isOwner && user.role !== "admin" && !isBarber) {
    throw new AppError("Forbidden", 403);
  }

  const allowed = ["pending", "confirmed", "cancelled", "completed", "rejected"];
  if (!allowed.includes(status)) {
    throw new AppError("Invalid status", 400);
  }

  const prev = appt.status;
  appt.status = status;
  await appt.save();

  if (status === "cancelled" && prev !== "cancelled") {
    await Slot.findByIdAndUpdate(appt.slotId, {
      $set: { isBooked: false, appointmentId: null },
    });
    await notifyBookingParticipants(appt, "cancelled");
  } else if (status === "confirmed") {
    await notifyBookingParticipants(appt, "confirmed");
  } else if (status === "rejected") {
    await Slot.findByIdAndUpdate(appt.slotId, {
      $set: { isBooked: false, appointmentId: null },
    });
    await notifyBookingParticipants(appt, "rejected");
  } else if (status === "completed") {
    await notifyBookingParticipants(appt, "completed");
  }

  return appt;
}
