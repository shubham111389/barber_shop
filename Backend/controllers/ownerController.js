import { Appointment } from "../models/Appointment.js";
import { BarberShop } from "../models/BarberShop.js";
import { AppError } from "../utils/AppError.js";

export async function dashboard(req, res) {
  const { shopId } = req.query;
  if (!shopId) throw new AppError("shopId query required", 400);

  const shop = await BarberShop.findById(shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.ownerId) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }

  const match = { shopId: shop._id };
  const [totalBookings, completed, pending, revenueAgg, customers] = await Promise.all([
    Appointment.countDocuments(match),
    Appointment.countDocuments({ ...match, status: "completed" }),
    Appointment.countDocuments({ ...match, status: { $in: ["pending", "confirmed"] } }),
    Appointment.aggregate([
      { $match: { ...match, status: "completed" } },
      { $group: { _id: null, total: { $sum: "$price" } } },
    ]),
    Appointment.distinct("customerId", match),
  ]);

  const earnings = revenueAgg[0]?.total || 0;

  res.json({
    success: true,
    data: {
      shopId: shop._id,
      totalBookings,
      completedBookings: completed,
      activeBookings: pending,
      earnings,
      activeCustomers: customers.length,
    },
  });
}
