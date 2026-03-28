let ioRef = null;

export function setSocketIO(io) {
  ioRef = io;
}

export function emitSlotUpdate(shopId, payload) {
  if (!ioRef) return;
  ioRef.to(`shop:${shopId}`).emit("slots:update", payload);
}

export function emitBookingUpdate(shopId, payload) {
  if (!ioRef) return;
  ioRef.to(`shop:${shopId}`).emit("bookings:update", payload);
}
