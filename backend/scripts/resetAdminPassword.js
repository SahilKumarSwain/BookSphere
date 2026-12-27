
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const resetAdminPassword = async () => {
  try {
    const oldEmail = process.env.OLD_ADMIN_EMAIL?.trim().toLowerCase();
    const newEmail = process.env.RESET_ADMIN_EMAIL?.trim().toLowerCase();
    const newPassword = process.env.RESET_ADMIN_PASSWORD;

    if (!oldEmail || !newEmail || !newPassword) {
      throw new Error("Admin email or password settings are missing.");
    }

    if (newPassword.length < 12) {
      throw new Error("Password must be at least 12 characters.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const admin = await User.findOne({
      email: oldEmail,
      role: "admin"
    });

    if (!admin) {
      throw new Error("Existing Admin account not found.");
    }

    if (oldEmail !== newEmail) {
      const existingUser = await User.findOne({ email: newEmail });

      if (existingUser) {
        throw new Error("New email is already registered.");
      }
    }

    admin.email = newEmail;
    admin.password = await bcrypt.hash(newPassword, 12);

    await admin.save();

    console.log("Admin email and password updated successfully!");
    console.log("New Admin Email:", admin.email);

  } catch (error) {
    console.error("Admin update failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

resetAdminPassword();
