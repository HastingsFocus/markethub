
import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  updateProduct,
  archiveProduct,
  uploadProductImages,
  deleteProductImage,
  replaceProductImage,
} from "../controllers/productController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// PUBLIC: Browse products
router.get("/", getProducts);

// SELLER: View own products
router.get(
  "/seller/my-products",
  protect,
  authorize("seller"),
  getMyProducts
);

// SELLER: Create product
router.post(
  "/",
  protect,
  authorize("seller"),
  createProduct
);

// SELLER: Upload product images
router.post(
  "/:id/images",
  protect,
  authorize("seller"),
  upload.array("images", 5),
  uploadProductImages
);

// SELLER: Replace one product image
router.put(
  "/:id/images/:imageId",
  protect,
  authorize("seller"),
  upload.single("image"),
  replaceProductImage
);

// SELLER: Delete one product image
router.delete(
  "/:id/images/:imageId",
  protect,
  authorize("seller"),
  deleteProductImage
);

// PUBLIC: View one product
router.get("/:id", getProductById);

// SELLER: Update product
router.put(
  "/:id",
  protect,
  authorize("seller"),
  updateProduct
);

// SELLER: Archive product
router.delete(
  "/:id",
  protect,
  authorize("seller"),
  archiveProduct
);

export default router;
