
import api from "./api";

// Register a customer.
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Login.
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Logout.
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Get currently authenticated user.
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Update user profile.
export const updateUserProfile = async (profileData) => {
  const response = await api.put("/auth/profile", profileData);
  return response.data;
};

// Change password.
export const changeUserPassword = async (passwordData) => {
  const response = await api.put(
    "/auth/change-password",
    passwordData
  );

  return response.data;
};
