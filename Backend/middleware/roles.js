import { AppError } from "../utils/AppError.js";

export function authorize(...allowed) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Not authorized", 401));
    }
    if (!allowed.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403));
    }
    next();
  };
}
