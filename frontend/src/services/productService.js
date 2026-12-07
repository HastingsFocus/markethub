
import api from "./api";

// ==========================================
// PUBLIC PRODUCT FUNCTIONS
// ==========================================

// Get all active products.
// Supports search, category, price filters, sorting and pagination.
export const getProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

// Get one product by its ID.
export const getProductById = async (productId) => {
  const response = await api.get(`/products/${productId}`);
  return response.data.product;
};

// ==========================================
// SELLER PRODUCT FUNCTIONS
// ==========================================

// Get products belonging to the logged-in seller.
export const getMyProducts = async () => {
  const response = await api.get("/products/seller/my-products");
  return response.data;
};

// Create a new product.
export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

// Update an existing product.
export const updateProduct = async (productId, productData) => {
  const response = await api.put(`/products/${productId}`, productData);
  return response.data;
};

// Archive a product.
export const archiveProduct = async (productId) => {
  const response = await api.delete(`/products/${productId}`);
  return response.data;
};

// ==========================================
// PRODUCT IMAGE FUNCTIONS
// ==========================================

// Upload product images to Cloudinary through the backend.
// The backend upload route expects the multipart field "images".
export const uploadProductImages = async (productId, files) => {
  const formData = new FormData();

  Array.from(files).forEach((file) => {
    formData.append("images", file);
  });

  const response = await api.post(
    `/products/${productId}/images`,
    formData
  );

  return response.data;
};

// Replace an existing product image.
export const replaceProductImage = async (
  productId,
  imageId,
  file
) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.put(
    `/products/${productId}/images/${imageId}`,
    formData
  );

  return response.data;
};

// Delete a product image.
export const deleteProductImage = async (productId, imageId) => {
  const response = await api.delete(
    `/products/${productId}/images/${imageId}`
  );

  return response.data;
};
