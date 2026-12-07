
import mongoose from "mongoose";

const paymentCustomerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    txRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    customerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    customer: {
      type: paymentCustomerSchema,
      required: true,
    },

    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
      },
    ],

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "MWK",
      enum: ["MWK"],
    },

    preferredPaymentMethod: {
      type: String,
      enum: ["airtel_money", "tnm_mpamba", "card"],
      required: true,
    },

    provider: {
      type: String,
      default: "paychangu",
      enum: ["paychangu"],
    },

    status: {
      type: String,
      enum: ["pending", "paid", "failed", "expired", "refunded"],
      default: "pending",
      index: true,
    },

    checkoutUrl: {
      type: String,
      default: "",
    },

    providerReference: {
      type: String,
      default: "",
    },

    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ status: 1, expiresAt: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
