import express from "express";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUserProfile,
  changePassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Protected authentication routes
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, updateUserProfile);
router.put("/change-password", protect, changePassword);

export default router;