
import express from "express";

import {
  createCheckout,
  handlePayChanguWebhook,
  verifyCheckoutPayment,
  simulateMockPayment,
} from "../controllers/paymentController.js";

const router = express.Router();

// Create checkout and reserve stock.
router.post("/checkout", createCheckout);

// Receive and process PayChangu webhook notifications.
router.post("/webhook", handlePayChanguWebhook);

// Check the status of a payment.
router.get("/verify/:txRef", verifyCheckoutPayment);

// Development-only mock payment endpoint.
router.post("/mock/:txRef", simulateMockPayment);

export default router;
