
import mongoose from "mongoose";
import Product from "../models/Product.js";
import cloudinary from "../config/cloudinary.js";

// SELLER: CREATE PRODUCT
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      category,
      brand,
      price,
      compareAtPrice,
      stock,
      sku,
      condition,
      status,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name, description and category are required.",
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock ?? 0);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product price.",
      });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a whole number of zero or more.",
      });
    }

    let parsedCompareAtPrice = null;

    if (
      compareAtPrice !== undefined &&
      compareAtPrice !== null &&
      compareAtPrice !== ""
    ) {
      parsedCompareAtPrice = Number(compareAtPrice);

      if (
        !Number.isFinite(parsedCompareAtPrice) ||
        parsedCompareAtPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid comparison price.",
        });
      }
    }

    if (
      status !== undefined &&
      !["active", "draft"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Product status must be active or draft.",
      });
    }

    const product = await Product.create({
      seller: req.user._id,
      name: name.trim(),
      description: description.trim(),
      category: category.trim(),
      brand: typeof brand === "string" ? brand.trim() : "",
      price: parsedPrice,
      compareAtPrice: parsedCompareAtPrice,
      stock: parsedStock,
      sku: typeof sku === "string" ? sku.trim() : "",
      condition: condition || "new",
      images: [],
      status: status || "active",
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// PUBLIC: GET ALL ACTIVE PRODUCTS
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sort = "newest",
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12));

    const filter = {
      status: "active",
    };

    if (search && search.trim()) {
      filter.$text = { $search: search.trim() };
    }

    if (category && category.trim()) {
      filter.category = {
        $regex: `^${category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);

        if (!Number.isFinite(min) || min < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid minimum price.",
          });
        }

        filter.price.$gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);

        if (!Number.isFinite(max) || max < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid maximum price.",
          });
        }

        filter.price.$lte = max;
      }

      if (
        filter.price.$gte !== undefined &&
        filter.price.$lte !== undefined &&
        filter.price.$gte > filter.price.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price.",
        });
      }
    }

    let sortOption = { createdAt: -1 };

    if (sort === "price-low") sortOption = { price: 1 };
    if (sort === "price-high") sortOption = { price: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("seller", "fullName")
        .sort(sortOption)
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      products,
    });
  } catch (error) {
    next(error);
  }
};

// PUBLIC: GET ONE PRODUCT
export const getProductById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      status: "active",
    }).populate("seller", "fullName");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// SELLER: GET OWN PRODUCTS
export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      seller: req.user._id,
      status: { $ne: "archived" },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// SELLER: UPDATE OWN PRODUCT
export const updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    // Images are managed through the dedicated Cloudinary upload route.
    const allowedFields = [
      "name",
      "description",
      "category",
      "brand",
      "price",
      "compareAtPrice",
      "stock",
      "sku",
      "condition",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid product fields were provided.",
      });
    }

    if (
      updates.name !== undefined &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name cannot be empty.",
      });
    }

    if (
      updates.description !== undefined &&
      (typeof updates.description !== "string" ||
        !updates.description.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Product description cannot be empty.",
      });
    }

    if (
      updates.category !== undefined &&
      (typeof updates.category !== "string" || !updates.category.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Product category cannot be empty.",
      });
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price.",
        });
      }
    }

    if (updates.compareAtPrice !== undefined) {
      if (
        updates.compareAtPrice === null ||
        updates.compareAtPrice === ""
      ) {
        updates.compareAtPrice = null;
      } else {
        updates.compareAtPrice = Number(updates.compareAtPrice);

        if (
          !Number.isFinite(updates.compareAtPrice) ||
          updates.compareAtPrice < 0
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid comparison price.",
          });
        }
      }
    }

    if (updates.stock !== undefined) {
      updates.stock = Number(updates.stock);

      if (!Number.isInteger(updates.stock) || updates.stock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a whole number of zero or more.",
        });
      }
    }

    if (
      updates.status !== undefined &&
      !["active", "draft", "archived"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product status.",
      });
    }

    if (
      updates.condition !== undefined &&
      !["new", "used", "refurbished"].includes(updates.condition)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product condition.",
      });
    }

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    if (updates.description !== undefined) {
      updates.description = updates.description.trim();
    }

    if (updates.category !== undefined) {
      updates.category = updates.category.trim();
    }

    if (updates.brand !== undefined) {
      if (typeof updates.brand !== "string") {
        return res.status(400).json({
          success: false,
          message: "Brand must be text.",
        });
      }

      updates.brand = updates.brand.trim();
    }

    if (updates.sku !== undefined) {
      if (typeof updates.sku !== "string") {
        return res.status(400).json({
          success: false,
          message: "SKU must be text.",
        });
      }

      updates.sku = updates.sku.trim();
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
        status: { $ne: "archived" },
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your listings.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// SELLER: ARCHIVE OWN PRODUCT
export const archiveProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
        status: { $ne: "archived" },
      },
      { $set: { status: "archived" } },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your listings.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product archived successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// SELLER: UPLOAD PRODUCT IMAGES TO CLOUDINARY
export const uploadProductImages = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      seller: req.user._id,
      status: { $ne: "archived" },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your listings.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    // Support existing products whose images field may be empty or missing.
    if (!Array.isArray(product.images)) {
      product.images = [];
    }

    if (product.images.length + req.files.length > 5) {
      return res.status(400).json({
        success: false,
        message: "A product can have a maximum of 5 images.",
      });
    }

    const uploadedImages = [];

    for (const file of req.files) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "markethub/products",
            resource_type: "image",
          },
          (error, result) => {
  if  (error) {
  console.error("CLOUDINARY ERROR DETAILS:", {
    message: error.message,
    http_code: error.http_code,
    response: error.response,
    headers: error.response?.headers,
    cldError:
      error.response?.headers?.["x-cld-error"],
  });

  return reject(error);
}
  resolve(result);
}
        );

        stream.end(file.buffer);
      });

      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id,
      });
    }

    product.images.push(...uploadedImages);

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product images uploaded successfully.",
      images: product.images,
      product,
    });
  } catch (error) {
    next(error);
  }
};


// SELLER: DELETE ONE PRODUCT IMAGE
export const deleteProductImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(imageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or image ID.",
      });
    }

    const product = await Product.findOne({
      _id: id,
      seller: req.user._id,
      status: { $ne: "archived" },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your listings.",
      });
    }

    const image = product.images.id(imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Product image not found.",
      });
    }

    const publicId = image.publicId;

    // Remove image reference from MongoDB first.
    image.deleteOne();
    await product.save();

    // Remove the actual image from Cloudinary.
    let cloudinaryDeleted = false;

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      cloudinaryDeleted = result.result === "ok" ||
        result.result === "not found";

      if (!cloudinaryDeleted) {
        console.error("Cloudinary image deletion was not confirmed:", result);
      }
    } catch (cloudinaryError) {
      console.error("Cloudinary deletion error:", cloudinaryError.message);
    }

    return res.status(200).json({
      success: true,
      message: cloudinaryDeleted
        ? "Product image deleted successfully."
        : "Image removed from the product, but Cloudinary cleanup needs attention.",
      cloudinaryDeleted,
      product,
    });

  } catch (error) {
    next(error);
  }
};


// SELLER: REPLACE ONE PRODUCT IMAGE
export const replaceProductImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(imageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or image ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a replacement image.",
      });
    }

    const product = await Product.findOne({
      _id: id,
      seller: req.user._id,
      status: { $ne: "archived" },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your listings.",
      });
    }

    const image = product.images.id(imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Product image not found.",
      });
    }

    const oldPublicId = image.publicId;

    // Upload the replacement image to Cloudinary.
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "markethub/products",
          resource_type: "image",
        },
        (error, uploadedResult) => {
          if (error) {
            return reject(error);
          }

          resolve(uploadedResult);
        }
      );

      stream.end(req.file.buffer);
    });

    // Update the existing MongoDB image record.
    image.url = result.secure_url;
    image.publicId = result.public_id;

    try {
      await product.save();
    } catch (databaseError) {
      // If saving fails, remove the newly uploaded image.
      try {
        await cloudinary.uploader.destroy(result.public_id);
      } catch (cleanupError) {
        console.error(
          "New image cleanup failed:",
          cleanupError.message
        );
      }

      throw databaseError;
    }

    // The database now points to the replacement.
    // Remove the old image from Cloudinary.
    let oldImageDeleted = false;

    try {
      const deletionResult =
        await cloudinary.uploader.destroy(oldPublicId);

      oldImageDeleted =
        deletionResult.result === "ok" ||
        deletionResult.result === "not found";

      if (!oldImageDeleted) {
        console.error(
          "Old Cloudinary image deletion was not confirmed:",
          deletionResult
        );
      }
    } catch (cloudinaryError) {
      console.error(
        "Old image cleanup error:",
        cloudinaryError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: oldImageDeleted
        ? "Product image replaced successfully."
        : "Replacement saved, but the old Cloudinary image needs cleanup.",
      oldImageDeleted,
      image: product.images.id(imageId),
      product,
    });

  } catch (error) {
    next(error);
  }
};
