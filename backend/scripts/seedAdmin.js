import dotenv from "dotenv";
import mongoose from "mongoose";

import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    if (
      !process.env.MONGO_URI ||
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD
    ) {
      throw new Error(
        "MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env"
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("An account with this admin email already exists.");
      return;
    }

    const admin = await User.create({
      fullName: process.env.ADMIN_NAME || "MarketHub Administrator",
      email,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    console.log("MarketHub admin account created successfully!");
    console.log(`Admin email: ${admin.email}`);
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();