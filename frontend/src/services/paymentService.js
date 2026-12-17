
import api from "./api";

// Create one checkout and one payment for the entire cart.
export const createCheckout = async (checkoutData) => {
  const response = await api.post("/payments/checkout", checkoutData);
  return response.data;
};

// Retrieve the latest payment status.
export const verifyPayment = async (txRef) => {
  const response = await api.get(
    `/payments/verify/${encodeURIComponent(txRef)}`
  );

  return response.data;
};

// Development-only mock payment simulation.
export const simulateMockPayment = async (txRef, status) => {
  const response = await api.post(
    `/payments/mock/${encodeURIComponent(txRef)}`,
    { status }
  );

  return response.data;
};
