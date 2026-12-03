
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: 5000,
    },

    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
      maxlength: 100,
    },

    brand: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [1, "Price must be greater than zero"],
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
      maxlength: 50,
    },

    condition: {
      type: String,
      enum: ["new", "used", "refurbished"],
      default: "new",
    },

    // Product images stored as Cloudinary objects
    images: [
      {
        url: {
          type: String,
          required: true,
        },

        publicId: {
          type: String,
          required: true,
        },
      },
    ],

    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "active",
    },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", category: "text" });
productSchema.index({ seller: 1, createdAt: -1 });
productSchema.index({ status: 1, createdAt: -1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
