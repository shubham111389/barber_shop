import { Router } from "express";
import * as fav from "../controllers/favoriteController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", protect, asyncHandler(fav.listFavorites));
router.post("/:shopId", protect, asyncHandler(fav.addFavorite));
router.delete("/:shopId", protect, asyncHandler(fav.removeFavorite));

export default router;
