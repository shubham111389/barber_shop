import { Service } from "../models/Service.js";
import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

async function assertShopOwner(shopId, user) {
  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (user.role !== "admin" && String(shop.ownerId) !== String(user._id)) {
    throw new AppError("Forbidden", 403);
  }
  return shop;
}

export async function createService(req, res) {
  const { shopId, name, description, durationMinutes, price } = req.body;
  await assertShopOwner(shopId, req.user);

  const service = await Service.create({
    shopId,
    name,
    description,
    durationMinutes,
    price,
  });
  res.status(201).json({ success: true, data: service });
}

export async function listServicesByShop(req, res) {
  const { shopId } = req.params;
  const services = await Service.find({ shopId, isActive: true }).lean();
  res.json({ success: true, data: services });
}

export async function updateService(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) throw new AppError("Service not found", 404);
  await assertShopOwner(service.shopId, req.user);

  const allowed = ["name", "description", "durationMinutes", "price", "isActive"];
  for (const k of allowed) {
    if (req.body[k] !== undefined) service[k] = req.body[k];
  }
  await service.save();
  res.json({ success: true, data: service });
}
