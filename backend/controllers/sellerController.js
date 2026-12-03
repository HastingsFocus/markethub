
import SellerProfile from "../models/SellerProfile.js";
import User from "../models/User.js";

// CUSTOMER APPLIES TO BECOME A SELLER
export const applyToBecomeSeller = async (req, res, next) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customer accounts can apply to become sellers.",
      });
    }

    const {
      businessName,
      businessType,
      businessPhone,
      businessEmail,
      businessAddress,
      city,
      district,
      description,
    } = req.body;

    const requiredFields = {
      businessName,
      businessType,
      businessPhone,
      businessAddress,
      city,
      district,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} is required.`,
        });
      }
    }

    if (
      businessEmail !== undefined &&
      businessEmail !== null &&
      typeof businessEmail !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Business email must be valid text.",
      });
    }

    const existingApplication = await SellerProfile.findOne({
      user: req.user._id,
    });

    const applicationData = {
      businessName: businessName.trim(),
      businessType: businessType.trim(),
      businessPhone: businessPhone.trim(),
      businessEmail: businessEmail?.trim().toLowerCase() || null,
      businessAddress: businessAddress.trim(),
      city: city.trim(),
      district: district.trim(),
      description:
        typeof description === "string" ? description.trim() : "",
      status: "pending",
      adminReviewNotes: "",
      reviewedBy: null,
      reviewedAt: null,
    };

    if (existingApplication) {
      if (existingApplication.status === "approved") {
        return res.status(409).json({
          success: false,
          message: "You already have an approved seller account.",
        });
      }

      if (existingApplication.status === "pending") {
        return res.status(409).json({
          success: false,
          message: "You already have a pending seller application.",
        });
      }

      Object.assign(existingApplication, applicationData);

      await existingApplication.save();

      return res.status(200).json({
        success: true,
        message: "Your seller application has been resubmitted.",
        application: existingApplication,
      });
    }

    const application = await SellerProfile.create({
      user: req.user._id,
      ...applicationData,
    });

    res.status(201).json({
      success: true,
      message: "Seller application submitted successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// CUSTOMER CHECKS THEIR APPLICATION
export const getMySellerApplication = async (req, res, next) => {
  try {
    const application = await SellerProfile.findOne({
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      application: application || null,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN GETS ALL SELLER APPLICATIONS
export const getAllSellerApplications = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status) {
      if (!["pending", "approved", "rejected"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status.",
        });
      }

      filter.status = req.query.status;
    }

    const applications = await SellerProfile.find(filter)
      .populate("user", "fullName email phone role")
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN APPROVES SELLER APPLICATION
export const approveSellerApplication = async (req, res, next) => {
  try {
    const application = await SellerProfile.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Seller application not found.",
      });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `This application is already ${application.status}.`,
      });
    }

    const user = await User.findById(application.user);

    if (!user || user.role !== "customer") {
      return res.status(400).json({
        success: false,
        message: "The applicant is not an eligible customer account.",
      });
    }

    user.role = "seller";
    await user.save();

    application.status = "approved";
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    application.adminReviewNotes =
      typeof req.body.adminReviewNotes === "string"
        ? req.body.adminReviewNotes.trim()
        : "Application approved.";

    await application.save();

    res.status(200).json({
      success: true,
      message: "Seller application approved successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN REJECTS SELLER APPLICATION
export const rejectSellerApplication = async (req, res, next) => {
  try {
    const application = await SellerProfile.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Seller application not found.",
      });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `This application is already ${application.status}.`,
      });
    }

    const { adminReviewNotes } = req.body;

    if (
      typeof adminReviewNotes !== "string" ||
      !adminReviewNotes.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason for rejecting this application.",
      });
    }

    application.status = "rejected";
    application.adminReviewNotes = adminReviewNotes.trim();
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();

    await application.save();

    res.status(200).json({
      success: true,
      message: "Seller application rejected.",
      application,
    });
  } catch (error) {
    next(error);
  }
};
