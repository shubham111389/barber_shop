import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

export async function createShop(req, res) {
  const {
    name,
    description,
    address,
    city,
    phone,
    coordinates,
    images,
    slotDurationMinutes,
    openingHours,
  } = req.body;

  if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
    throw new AppError("coordinates [lng, lat] required", 400);
  }

  const shop = await BarberShop.create({
    name,
    description,
    address,
    city,
    phone,
    ownerId: req.user._id,
    location: { type: "Point", coordinates },
    images: images || [],
    slotDurationMinutes: slotDurationMinutes || 30,
    openingHours: openingHours || {},
  });

  res.status(201).json({ success: true, data: shop });
}

export async function listShops(req, res) {
  const {
    search,
    lat,
    lng,
    radiusKm = 10,
    page = 1,
    limit = 20,
    city,
  } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const lim = Math.min(Number(limit) || 20, 100);

  if (lat != null && lng != null) {
    const lngNum = Number(lng);
    const latNum = Number(lat);
    const radius = Number(radiusKm) / 6378.1;
    const shops = await BarberShop.find({
      isActive: true,
      location: {
        $geoWithin: {
          $centerSphere: [[lngNum, latNum], radius],
        },
      },
    })
      .skip(skip)
      .limit(lim)
      .lean();

    return res.json({
      success: true,
      data: shops,
      page: Number(page),
      limit: lim,
    });
  }

  const filter = { isActive: true };
  if (city) filter.city = new RegExp(city, "i");
  if (search) {
    filter.$or = [
      { name: new RegExp(search, "i") },
      { city: new RegExp(search, "i") },
      { address: new RegExp(search, "i") },
    ];
  }

  const [shops, total] = await Promise.all([
    BarberShop.find(filter)
      .skip(skip)
      .limit(lim)
      .sort({ createdAt: -1 })
      .lean(),
    BarberShop.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: shops,
    page: Number(page),
    limit: lim,
    total,
  });
}

export async function getShop(req, res) {
  const shop = await BarberShop.findById(req.params.id);
  if (!shop) throw new AppError("Shop not found", 404);
  res.json({ success: true, data: shop });
}

export async function updateShop(req, res) {
  const shop = await BarberShop.findById(req.params.id);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.ownerId) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
  const allowed = [
    "name",
    "description",
    "address",
    "city",
    "phone",
    "images",
    "slotDurationMinutes",
    "openingHours",
    "isActive",
  ];
  for (const k of allowed) {
    if (req.body[k] !== undefined) shop[k] = req.body[k];
  }
  if (req.body.coordinates) {
    shop.location = { type: "Point", coordinates: req.body.coordinates };
  }
  await shop.save();
  res.json({ success: true, data: shop });
}
