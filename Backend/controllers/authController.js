import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { signToken } from "../middleware/auth.js";

const PUBLIC_ROLES = ["customer", "owner", "barber"];

export async function register(req, res) {
  const { email, password, name, phone, role = "customer" } = req.body;
  if (!PUBLIC_ROLES.includes(role)) {
    throw new AppError("Invalid role for self-registration", 400);
  }
  const exists = await User.findOne({ email });
  if (exists) {
    throw new AppError("Email already registered", 409);
  }
  const user = await User.create({
    email,
    password,
    name,
    phone,
    role,
  });
  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid credentials", 401);
  }
  if (!user.isActive) {
    throw new AppError("Account disabled", 403);
  }
  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      barberId: user.barberId,
    },
  });
}
