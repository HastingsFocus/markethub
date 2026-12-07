
import api from "./api";

// ==========================================
// CUSTOMER / SELLER FUNCTIONS
// ==========================================

// Submit a seller application.
export const applyToBecomeSeller = async (applicationData) => {
  const response = await api.post(
    "/sellers/apply",
    applicationData
  );

  return response.data;
};

// Get the logged-in user's seller application.
export const getMySellerApplication = async () => {
  const response = await api.get("/sellers/application");
  return response.data;
};

// ==========================================
// ADMIN SELLER MANAGEMENT
// ==========================================

// Get all seller applications.
export const getSellerApplications = async () => {
  const response = await api.get("/sellers/admin/applications");
  return response.data;
};

// Approve a seller application.
export const approveSellerApplication = async (applicationId) => {
  const response = await api.put(
    `/sellers/admin/applications/${applicationId}/approve`
  );

  return response.data;
};

// Reject a seller application.
export const rejectSellerApplication = async (
  applicationId,
  reviewNotes
) => {
  const response = await api.put(
    `/sellers/admin/applications/${applicationId}/reject`,
    { adminReviewNotes: reviewNotes }
  );

  return response.data;
};
