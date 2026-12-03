
import mongoose from "mongoose";

const sellerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    businessType: {
      type: String,
      required: true,
      trim: true,
    },

    businessPhone: {
      type: String,
      required: true,
      trim: true,
    },

    businessEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    businessAddress: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    district: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    adminReviewNotes: {
      type: String,
      default: "",
      trim: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const SellerProfile = mongoose.model(
  "SellerProfile",
  sellerProfileSchema
);

export default SellerProfile;
