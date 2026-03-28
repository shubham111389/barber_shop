import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { setSocketIO } from "./services/socketService.js";
import { startReminderCron } from "./services/reminderService.js";

async function main() {
  await connectDB();
  console.log("[db] connected");

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: env.clientOrigin.split(",").map((s) => s.trim()),
      methods: ["GET", "POST"],
    },
  });

  setSocketIO(io);

  io.on("connection", (socket) => {
    socket.on("join:shop", (shopId) => {
      if (shopId) socket.join(`shop:${shopId}`);
    });
    socket.on("leave:shop", (shopId) => {
      if (shopId) socket.leave(`shop:${shopId}`);
    });
  });

  startReminderCron();

  server.listen(env.port, () => {
    console.log(`[server] http://localhost:${env.port}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
