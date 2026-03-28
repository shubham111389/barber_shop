import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "./asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) {
    token = auth.slice(7);
  }
  if (!token) {
    throw new AppError("Not authorized, no token", 401);
  }
  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError("Not authorized, invalid token", 401);
  }
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new AppError("User not found or inactive", 401);
  }
  req.user = user;
  next();
});

export function signToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}
