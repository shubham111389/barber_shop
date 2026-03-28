import { Barber } from "../models/Barber.js";
import { User } from "../models/User.js";
import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

async function assertShopOwner(shopId, userId) {
  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.ownerId) !== String(userId)) {
    throw new AppError("Forbidden", 403);
  }
  return shop;
}

export async function createBarber(req, res) {
  const { shopId, userId, displayName, bio, specialties, avatar } = req.body;
  await assertShopOwner(shopId, req.user._id);

  const targetUser = await User.findById(userId);
  if (!targetUser) throw new AppError("User not found", 404);
  if (targetUser.role !== "barber") {
    throw new AppError("User must have role barber", 400);
  }

  const existing = await Barber.findOne({ userId });
  if (existing) {
    throw new AppError("Barber profile already exists for this user", 409);
  }

  const barber = await Barber.create({
    userId,
    shopId,
    displayName: displayName || targetUser.name,
    bio: bio || "",
    specialties: specialties || [],
    avatar,
  });

  targetUser.barberId = barber._id;
  targetUser.shopId = shopId;
  await targetUser.save();

  res.status(201).json({ success: true, data: barber });
}

export async function listBarbersByShop(req, res) {
  const { shopId } = req.params;
  const barbers = await Barber.find({ shopId, isActive: true })
    .populate("userId", "name email avatar")
    .lean();
  res.json({ success: true, data: barbers });
}

export async function updateBarber(req, res) {
  const barber = await Barber.findById(req.params.id);
  if (!barber) throw new AppError("Barber not found", 404);
  await assertShopOwner(barber.shopId, req.user._id);

  const allowed = ["displayName", "bio", "specialties", "avatar", "isActive"];
  for (const k of allowed) {
    if (req.body[k] !== undefined) barber[k] = req.body[k];
  }
  await barber.save();
  res.json({ success: true, data: barber });
}
