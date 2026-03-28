import { Favorite } from "../models/Favorite.js";
import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

export async function addFavorite(req, res) {
  const { shopId } = req.params;
  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  try {
    const fav = await Favorite.create({ userId: req.user._id, shopId });
    res.status(201).json({ success: true, data: fav });
  } catch (e) {
    if (e.code === 11000) {
      throw new AppError("Already in favorites", 409);
    }
    throw e;
  }
}

export async function removeFavorite(req, res) {
  await Favorite.deleteOne({
    userId: req.user._id,
    shopId: req.params.shopId,
  });
  res.json({ success: true, message: "Removed" });
}

export async function listFavorites(req, res) {
  const favs = await Favorite.find({ userId: req.user._id })
    .populate("shopId")
    .lean();
  res.json({ success: true, data: favs });
}
