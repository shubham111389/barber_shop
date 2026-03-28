import { Slot } from "../models/Slot.js";
import { BarberShop } from "../models/BarberShop.js";
import { generateSlotsForDay, listSlots, parseDateOnly } from "../services/slotService.js";
import { emitSlotUpdate } from "../services/socketService.js";
import { AppError } from "../utils/AppError.js";

export async function generateSlots(req, res) {
  const { shopId, date, barberId, durationMinutes } = req.body;
  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.ownerId) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }

  const result = await generateSlotsForDay({
    shopId,
    dateStr: date,
    barberId,
    durationMinutes,
  });
  emitSlotUpdate(shopId, { date, ...result });
  res.status(201).json({ success: true, data: result });
}

export async function getSlots(req, res) {
  const { shopId } = req.params;
  const { date, barberId } = req.query;
  if (!date) throw new AppError("Query ?date=YYYY-MM-DD required", 400);
  const slots = await listSlots(shopId, date, barberId || null);
  res.json({ success: true, data: slots });
}

export async function updateSlot(req, res) {
  const slot = await Slot.findById(req.params.id);
  if (!slot) throw new AppError("Slot not found", 404);
  const shop = await BarberShop.findById(slot.shopId);
  if (String(shop.ownerId) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }

  if (req.body.isBooked === false && slot.isBooked) {
    throw new AppError("Use booking cancel to free a booked slot", 400);
  }
  if (req.body.lockedUntil !== undefined) slot.lockedUntil = req.body.lockedUntil;
  if (req.body.lockedBy !== undefined) slot.lockedBy = req.body.lockedBy;
  await slot.save();
  emitSlotUpdate(slot.shopId, { slotId: slot._id });
  res.json({ success: true, data: slot });
}
