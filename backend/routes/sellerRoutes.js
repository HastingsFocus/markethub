
import express from "express";

import {
  applyToBecomeSeller,
  getMySellerApplication,
  getAllSellerApplications,
  approveSellerApplication,
  rejectSellerApplication,
} from "../controllers/sellerController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/apply", protect, applyToBecomeSeller);
router.get("/application", protect, getMySellerApplication);

// Admin routes
router.get(
  "/admin/applications",
  protect,
  authorize("admin"),
  getAllSellerApplications
);

router.put(
  "/admin/applications/:id/approve",
  protect,
  authorize("admin"),
  approveSellerApplication
);

router.put(
  "/admin/applications/:id/reject",
  protect,
  authorize("admin"),
  rejectSellerApplication
);

export default router;
