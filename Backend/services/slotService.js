import { Slot } from "../models/Slot.js";
import { Barber } from "../models/Barber.js";
import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

/** Parse "HH:mm" to minutes from midnight */
function parseTimeToMinutes(str) {
  if (!str || typeof str !== "string") return null;
  const [h, m] = str.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function getDayKey(date) {
  return DAY_KEYS[date.getUTCDay()];
}

/** Normalize input date string YYYY-MM-DD to UTC midnight Date */
export function parseDateOnly(dateStr) {
  const [y, mo, d] = dateStr.split("-").map(Number);
  if (!y || !mo || !d) return null;
  return new Date(Date.UTC(y, mo - 1, d, 0, 0, 0, 0));
}

/**
 * Auto-generate slots for a shop on a given calendar day (UTC date).
 * Uses shop.openingHours for the weekday and shop.slotDurationMinutes.
 */
export async function generateSlotsForDay({
  shopId,
  dateStr,
  barberId,
  durationMinutes: overrideDuration,
}) {
  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError("Invalid date, use YYYY-MM-DD", 400);
  }

  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);

  const dayKey = getDayKey(date);
  const day = shop.openingHours?.[dayKey];
  if (!day || day.closed) {
    throw new AppError("Shop closed on this day", 400);
  }

  const openM = parseTimeToMinutes(day.open || "09:00");
  const closeM = parseTimeToMinutes(day.close || "18:00");
  if (openM == null || closeM == null || closeM <= openM) {
    throw new AppError("Invalid opening hours for this day", 400);
  }

  const step = overrideDuration || shop.slotDurationMinutes || 30;
  const barberQuery = { shopId, isActive: true };
  if (barberId) barberQuery._id = barberId;

  const barbers = await Barber.find(barberQuery);
  if (!barbers.length) {
    throw new AppError("No active barbers for this shop", 400);
  }

  const docs = [];
  for (const b of barbers) {
    for (let start = openM; start + step <= closeM; start += step) {
      const end = start + step;
      docs.push({
        shopId,
        barberId: b._id,
        date,
        startMinutes: start,
        endMinutes: end,
        durationMinutes: step,
        isBooked: false,
      });
    }
  }

  if (!docs.length) return { inserted: 0, date: dateStr };

  try {
    const res = await Slot.insertMany(docs, { ordered: false });
    return { inserted: res.length, date: dateStr };
  } catch (e) {
    if (e.writeErrors) {
      const inserted = docs.length - e.writeErrors.length;
      return { inserted, date: dateStr, partial: true };
    }
    throw e;
  }
}

export async function listSlots(shopId, dateStr, barberId) {
  const date = parseDateOnly(dateStr);
  if (!date) throw new AppError("Invalid date", 400);
  const q = { shopId, date };
  if (barberId) q.barberId = barberId;
  return Slot.find(q)
    .sort({ startMinutes: 1 })
    .populate("barberId", "displayName avatar")
    .lean();
}
