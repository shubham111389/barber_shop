import { Notification } from "../models/Notification.js";

export async function listNotifications(req, res) {
  const { page = 1, limit = 30, unreadOnly } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const q = { userId: req.user._id };
  if (unreadOnly === "true") q.read = false;

  const [data, total] = await Promise.all([
    Notification.find(q)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(Number(limit), 100))
      .lean(),
    Notification.countDocuments(q),
  ]);
  res.json({ success: true, data, total, page: Number(page) });
}

export async function markRead(req, res) {
  await Notification.updateMany(
    { userId: req.user._id, _id: { $in: req.body.ids || [] } },
    { $set: { read: true } }
  );
  res.json({ success: true });
}
