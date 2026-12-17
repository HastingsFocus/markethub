import "dotenv/config";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import crypto from "crypto";


import Product from "../models/Product.js";
import User from "../models/User.js";
import SellerProfile from "../models/SellerProfile.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import {
  initiatePayChanguCheckout,
  verifyPayChanguTransaction,
} from "../services/paychanguService.js";

const CURRENCY = "MWK";
const PAYMENT_EXPIRY_MINUTES = 30;

// Resolve the customer from the optional login cookie.
// Guests are allowed to checkout without an account.
const getOptionalCustomer = async (req) => {
  const token = req.cookies?.markethub_token;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id isActive");

    if (!user || !user.isActive) {
      throw new Error("Your session is no longer valid. Please log in again.");
    }

    return user;
  } catch (error) {
    throw new Error(
      error.message || "Your session is invalid. Please log in again."
    );
  }
};

const createOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `MH-${timestamp}-${random}`;
};

const validateCheckoutDetails = ({ customer, delivery, paymentMethod }) => {
  if (!customer || typeof customer !== "object") {
    throw new Error("Customer information is required.");
  }

  if (
    !customer.fullName?.trim() ||
    !customer.email?.trim() ||
    !customer.phone?.trim()
  ) {
    throw new Error("Full name, email and phone number are required.");
  }

  const email = customer.email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please provide a valid email address.");
  }

  if (!delivery || typeof delivery !== "object") {
    throw new Error("Delivery information is required.");
  }

  if (
    !delivery.district?.trim() ||
    !delivery.city?.trim() ||
    !delivery.address?.trim()
  ) {
    throw new Error("District, city and delivery address are required.");
  }

  const allowedMethods = ["airtel_money", "tnm_mpamba", "card"];

  if (!allowedMethods.includes(paymentMethod)) {
    throw new Error("Please select a valid payment method.");
  }

  return {
    customer: {
      fullName: customer.fullName.trim(),
      email,
      phone: customer.phone.trim(),
    },
    delivery: {
      district: delivery.district.trim(),
      city: delivery.city.trim(),
      address: delivery.address.trim(),
      instructions: delivery.deliveryInstructions?.trim() || "",
    },
  };
};

// POST /api/payments/checkout
export const createCheckout = async (req, res) => {
  let session;
  let paymentId = null;
  let reservedItems = [];

  try {
    const { items, paymentMethod } = req.body;

    const { customer, delivery } = validateCheckoutDetails({
      customer: req.body.customer,
      delivery: req.body.delivery,
      paymentMethod,
    });

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (items.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Too many different products in one checkout.",
      });
    }

    // Combine duplicate product IDs and validate quantities.
    const quantities = new Map();

    for (const item of items) {
      const productId = item.productId;
      const quantity = Number(item.quantity);

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: "One or more product IDs are invalid.",
        });
      }

      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Product quantities must be whole numbers greater than zero.",
        });
      }

      const id = productId.toString();

      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }

    const customerUser = await getOptionalCustomer(req);

    const productIds = [...quantities.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      status: "active",
    }).lean();

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable.",
      });
    }

    const productMap = new Map(
      products.map((product) => [product._id.toString(), product])
    );

    // Validate stock and group items by seller.
    const sellerGroups = new Map();
    let grandTotal = 0;

    for (const [productId, quantity] of quantities.entries()) {
      const product = productMap.get(productId);

      if (!product) {
        throw new Error("A product in your cart is unavailable.");
      }

      if (product.stock < quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available stock: ${product.stock}.`
        );
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error(`Invalid price for "${product.name}".`);
      }

      const lineTotal = price * quantity;

      if (!Number.isSafeInteger(lineTotal)) {
        throw new Error("A product total is invalid.");
      }

      const sellerId = product.seller.toString();

      if (!sellerGroups.has(sellerId)) {
        sellerGroups.set(sellerId, {
          seller: product.seller,
          items: [],
          subtotal: 0,
        });
      }

      const group = sellerGroups.get(sellerId);

      group.items.push({
        product: product._id,
        productName: product.name,
        productImage: product.images?.[0]?.url || "",
        sku: product.sku || "",
        quantity,
        unitPrice: price,
        lineTotal,
      });

      group.subtotal += lineTotal;
      grandTotal += lineTotal;
    }

    if (!Number.isSafeInteger(grandTotal) || grandTotal < 1) {
      throw new Error("The checkout total is invalid.");
    }

    // Every seller must still have an active, approved seller account.
    const sellerIds = [...sellerGroups.keys()];

    const [sellers, approvedProfiles] = await Promise.all([
      User.find({
        _id: { $in: sellerIds },
        role: "seller",
        isActive: true,
      }).select("_id"),

      SellerProfile.find({
        user: { $in: sellerIds },
        status: "approved",
      }).select("user"),
    ]);

    const activeSellerIds = new Set(
      sellers.map((seller) => seller._id.toString())
    );

    const approvedSellerIds = new Set(
      approvedProfiles.map((profile) => profile.user.toString())
    );

    for (const sellerId of sellerIds) {
      if (
        !activeSellerIds.has(sellerId) ||
        !approvedSellerIds.has(sellerId)
      ) {
        throw new Error(
          "One or more products belong to a seller who is no longer approved."
        );
      }
    }

    const txRef = `MH-${Date.now()}-${new mongoose.Types.ObjectId()
      .toString()
      .slice(-8)}`;

    const expiresAt = new Date(
      Date.now() + PAYMENT_EXPIRY_MINUTES * 60 * 1000
    );

    session = await mongoose.startSession();

    // Reserve stock and create the payment + seller orders atomically.
    await session.withTransaction(async () => {
      reservedItems = [];

      for (const [productId, quantity] of quantities.entries()) {
        const result = await Product.updateOne(
          {
            _id: productId,
            status: "active",
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            "Stock changed while you were checking out. Please review your cart and try again."
          );
        }

        reservedItems.push({ productId, quantity });
      }

      const [payment] = await Payment.create(
        [
          {
            txRef,
            customerUser: customerUser?._id || null,
            customer,
            orders: [],
            amount: grandTotal,
            currency: CURRENCY,
            preferredPaymentMethod: paymentMethod,
            status: "pending",
            expiresAt,
          },
        ],
        { session }
      );

      paymentId = payment._id;

      const orderDocuments = [];

      for (const group of sellerGroups.values()) {
        orderDocuments.push({
          orderNumber: createOrderNumber(),
          payment: payment._id,
          customerUser: customerUser?._id || null,
          seller: group.seller,
          customer,
          delivery,
          items: group.items,
          subtotal: group.subtotal,
          deliveryFee: 0,
          total: group.subtotal,
          currency: CURRENCY,
          status: "pending_payment",
          paymentStatus: "pending",
        });
      }

      const createdOrders = await Order.create(orderDocuments, {
        session,
      });

      payment.orders = createdOrders.map((order) => order._id);

      await payment.save({ session });
    });


    // DEVELOPMENT-ONLY MOCK PAYMENT MODE
    if (
      process.env.NODE_ENV !== "production" &&
      process.env.MOCK_PAYMENTS === "true"
    ) {
      const backendUrl = process.env.BACKEND_URL;

      if (!backendUrl) {
        throw new Error("BACKEND_URL must be configured.");
      }

      await Payment.updateOne(
        { _id: paymentId, status: "pending" },
        {
          $set: {
            providerResponse: {
              mockPayment: true,
              message: "Development mock checkout created.",
            },
          },
        }
      );

      return res.status(201).json({
        success: true,
        message:
          "Development checkout created. Simulate the payment to continue.",
        data: {
          txRef,
          amount: grandTotal,
          currency: CURRENCY,
          checkoutUrl: null,
          mockMode: true,
          mockEndpoint: `${backendUrl}/api/payments/mock/${txRef}`,
          expiresAt,
          sellerOrders: sellerGroups.size,
        },
      });
    }


    // The database transaction is committed before contacting PayChangu.
    const backendUrl = process.env.BACKEND_URL;
    const clientUrl = process.env.CLIENT_URL;

    if (!backendUrl || !clientUrl) {
      throw new Error("BACKEND_URL and CLIENT_URL must be configured.");
    }

    const payChanguResponse = await initiatePayChanguCheckout({
      amount: grandTotal,
      txRef,
      customer,
      callbackUrl: `${backendUrl}/api/payments/webhook`,
      returnUrl: `${clientUrl}/payment/result?tx_ref=${encodeURIComponent(
        txRef
      )}`,
    });

    const checkoutUrl = payChanguResponse.data.checkout_url;

    await Payment.updateOne(
      { _id: paymentId, status: "pending" },
      {
        $set: {
          checkoutUrl,
          providerResponse: payChanguResponse,
        },
      }
    );

    return res.status(201).json({
      success: true,
      message: "Checkout created successfully. Continue to PayChangu to complete payment.",
      data: {
        txRef,
        amount: grandTotal,
        currency: CURRENCY,
        checkoutUrl,
        expiresAt,
        sellerOrders: sellerGroups.size,
      },
    });
  } catch (error) {
    // If PayChangu initiation fails after stock was reserved,
    // mark the payment failed and restore the reserved quantities.
    if (paymentId && session) {
      try {
        await session.withTransaction(async () => {
          const payment = await Payment.findOneAndUpdate(
            { _id: paymentId, status: "pending" },
            {
              $set: { status: "failed" },
            },
            { new: true, session }
          );

          if (payment) {
            for (const item of reservedItems) {
              await Product.updateOne(
                { _id: item.productId },
                { $inc: { stock: item.quantity } },
                { session }
              );
            }

            await Order.updateMany(
              { payment: paymentId, paymentStatus: "pending" },
              {
                $set: {
                  status: "cancelled",
                  paymentStatus: "failed",
                },
              },
              { session }
            );
          }
        });
      } catch (rollbackError) {
        console.error("Checkout rollback failed:", rollbackError);
      }
    }

    console.error("Checkout error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create checkout.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET /api/payments/verify/:txRef
// This endpoint is for checking payment status, not for trusting
// a browser redirect as proof of payment.

const verifyProviderPayment = async (txRef, expectedAmount) => {
  const response = await verifyPayChanguTransaction(txRef);
  const transaction = response?.data;

  if (!transaction) {
    throw new Error("PayChangu returned an invalid verification response.");
  }

  if (transaction.tx_ref !== txRef) {
    throw new Error("Transaction reference does not match.");
  }

  if (String(transaction.status).toLowerCase() !== "success") {
    throw new Error("Payment has not been confirmed.");
  }

  if (transaction.currency !== "MWK") {
    throw new Error("Payment currency does not match.");
  }

  const paidAmount = Number(transaction.amount);

  // MarketHub expects the exact amount calculated by the backend.
  if (!Number.isFinite(paidAmount) || paidAmount !== expectedAmount) {
    throw new Error("The payment amount does not match the order total.");
  }

  return transaction;
};

// Only this function can move a payment and its seller orders to paid.
const markPaymentAsPaid = async (paymentId, transaction) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOneAndUpdate(
  {
    _id: paymentId,
    status: "pending",
  },
        {
          $set: {
            status: "paid",
            providerReference: transaction.reference || "",
            providerResponse: transaction,
            verifiedAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      // Another webhook or verification request may have processed it already.
      if (!payment) {
        const existingPayment = await Payment.findById(paymentId).session(
          session
        );

        if (existingPayment?.status === "paid") {
          return;
        }

        throw new Error(
          "Payment is no longer pending or has expired."
        );
      }

      await Order.updateMany(
        {
          payment: payment._id,
          paymentStatus: "pending",
        },
        {
          $set: {
            status: "paid",
            paymentStatus: "paid",
            paidAt: new Date(),
          },
        },
        { session }
      );
    });

    return await Payment.findById(paymentId).populate("orders");
  } finally {
    await session.endSession();
  }
};

// POST /api/payments/webhook
export const handlePayChanguWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.PAYCHANGU_WEBHOOK_SECRET;
    const signature = req.get("Signature");

    if (!webhookSecret) {
      console.error("PAYCHANGU_WEBHOOK_SECRET is not configured.");

      return res.status(500).json({
        success: false,
        message: "Webhook configuration error.",
      });
    }

    if (!signature || !Buffer.isBuffer(req.rawBody)) {
      return res.status(400).json({
        success: false,
        message: "Missing webhook signature or raw request body.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.rawBody)
      .digest("hex");

    const received = signature.trim();

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(received, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    const payload = req.body;

    const txRef =
      payload?.tx_ref ||
      payload?.data?.tx_ref ||
      payload?.reference;

    if (!txRef) {
      // Validly signed but irrelevant or unsupported event.
      return res.status(200).json({
        success: true,
        message: "Webhook received.",
      });
    }

    const payment = await Payment.findOne({ txRef });

    if (!payment) {
      // Acknowledge unknown references to avoid endless retries.
      console.warn("PayChangu webhook: unknown transaction reference.");

      return res.status(200).json({
        success: true,
        message: "Webhook received.",
      });
    }

    if (payment.status === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment was already processed.",
      });
    }

    // PayChangu can send notifications for individual failed attempts.
    // Do not cancel the order while the hosted checkout may still be retried.
    if (String(payload.status).toLowerCase() !== "success") {
      return res.status(200).json({
        success: true,
        message: "Payment attempt notification received.",
      });
    }

    // Always verify directly with PayChangu before fulfilling.
    const transaction = await verifyProviderPayment(
      payment.txRef,
      payment.amount
    );

    await markPaymentAsPaid(payment._id, transaction);

    return res.status(200).json({
      success: true,
      message: "Payment successfully verified and processed.",
    });
  } catch (error) {
    console.error("PayChangu webhook error:", error);

    // Non-200 allows PayChangu to retry transient failures.
    return res.status(500).json({
      success: false,
      message: "Webhook processing failed.",
    });
  }
};

// GET /api/payments/verify/:txRef

export const verifyCheckoutPayment = async (req, res) => {
  try {
    const { txRef } = req.params;

    if (!txRef || typeof txRef !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid transaction reference is required.",
      });
    }

    const payment = await Payment.findOne({ txRef });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    // Verify directly with PayChangu whenever payment is still pending.
    // Do not rely on the browser redirect or expiry timestamp alone.
    if (
  payment.status === "pending" &&
  payment.providerResponse?.mockPayment !== true
) {
  try {
    const transaction = await verifyProviderPayment(
      payment.txRef,
      payment.amount
    );

    await markPaymentAsPaid(payment._id, transaction);
  } catch (verificationError) {
    console.log(
      "Payment not yet confirmed:",
      verificationError.message
    );
  }
}

    // Fetch the latest payment status after verification.
    const updatedPayment = await Payment.findById(payment._id);

    if (!updatedPayment) {
      return res.status(404).json({
        success: false,
        message: "Payment record could not be retrieved.",
      });
    }

    // Return only safe payment information.
    // Do not expose order details through a public transaction-reference lookup.
    return res.status(200).json({
      success: true,
      data: {
        txRef: updatedPayment.txRef,
        amount: updatedPayment.amount,
        currency: updatedPayment.currency,
        status: updatedPayment.status,
        expired:
          updatedPayment.status === "pending" &&
          updatedPayment.expiresAt <= new Date(),
        message:
          updatedPayment.status === "paid"
            ? "Payment successfully confirmed."
            : updatedPayment.status === "pending"
              ? "Payment is awaiting confirmation."
              : `Payment status: ${updatedPayment.status}.`,
      },
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment. Please try again.",
    });
  }
};


export const simulateMockPayment = async (req, res) => {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.MOCK_PAYMENTS !== "true"
  ) {
    return res.status(404).json({
      success: false,
      message: "Mock payments are disabled.",
    });
  }

  const session = await mongoose.startSession();

  try {
    const { txRef } = req.params;
    const { status } = req.body;

    if (!["success", "failed", "pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be success, failed or pending.",
      });
    }

    const payment = await Payment.findOne({ txRef });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (payment.providerResponse?.mockPayment !== true) {
      return res.status(400).json({
        success: false,
        message: "This is not a mock payment.",
      });
    }

    if (payment.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: `Payment is already ${payment.status}.`,
      });
    }

    if (status === "success") {
      const transaction = {
        tx_ref: txRef,
        reference: `MOCK-${txRef}`,
        amount: payment.amount,
        currency: payment.currency,
        status: "success",
        mockPayment: true,
      };

      await markPaymentAsPaid(payment._id, transaction);
    }

    if (status === "failed") {
      await session.withTransaction(async () => {
        const pendingPayment = await Payment.findOneAndUpdate(
          { _id: payment._id, status: "pending" },
          {
            $set: {
              status: "failed",
              providerResponse: {
                mockPayment: true,
                simulatedStatus: "failed",
              },
              verifiedAt: new Date(),
            },
          },
          { new: true, session }
        );

        if (!pendingPayment) {
          throw new Error("Payment is no longer pending.");
        }

        const orders = await Order.find({
          payment: payment._id,
        }).session(session);

        for (const order of orders) {
          for (const item of order.items) {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              { session }
            );
          }
        }

        await Order.updateMany(
          { payment: payment._id, paymentStatus: "pending" },
          {
            $set: {
              status: "cancelled",
              paymentStatus: "failed",
            },
          },
          { session }
        );
      });
    }

    if (status === "pending") {
      await Payment.updateOne(
        { _id: payment._id, status: "pending" },
        {
          $set: {
            providerResponse: {
              mockPayment: true,
              simulatedStatus: "pending",
            },
          },
        }
      );
    }

    const updatedPayment = await Payment.findById(payment._id);

    return res.status(200).json({
      success: true,
      message: `Mock payment result: ${status}.`,
      data: {
        txRef: updatedPayment.txRef,
        amount: updatedPayment.amount,
        status: updatedPayment.status,
      },
    });
  } catch (error) {
    console.error("Mock payment error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to simulate payment.",
    });
  } finally {
    await session.endSession();
  }
};



