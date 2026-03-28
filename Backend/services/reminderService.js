import cron from "node-cron";
import { Appointment } from "../models/Appointment.js";
import { notifyUser } from "./notificationService.js";

/** Run every hour — remind customers about appointments in the next 24h */
export function startReminderCron() {
  cron.schedule("0 * * * *", async () => {
    try {
      const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const appts = await Appointment.find({
        status: { $in: ["pending", "confirmed"] },
        createdAt: { $lte: soon },
      })
        .limit(100)
        .lean();

      for (const a of appts) {
        await notifyUser(a.customerId, {
          title: "Upcoming appointment",
          body: "You have an appointment scheduled soon.",
          type: "reminder",
          relatedId: a._id,
          relatedType: "Appointment",
        });
      }
    } catch (e) {
      console.error("[reminder cron]", e.message);
    }
  });
}
