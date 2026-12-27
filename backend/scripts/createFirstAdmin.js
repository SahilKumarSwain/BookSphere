
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createFirstAdmin = async () => {
  try {
    if (
      !process.env.BOOTSTRAP_ADMIN_NAME ||
      !process.env.BOOTSTRAP_ADMIN_EMAIL ||
      !process.env.BOOTSTRAP_ADMIN_PASSWORD
    ) {
      throw new Error("Admin setup details are missing from .env");
    }

    if (process.env.BOOTSTRAP_ADMIN_PASSWORD.length < 12) {
      throw new Error("Admin password must be at least 12 characters.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      throw new Error("An admin account already exists.");
    }

    const email = process.env.BOOTSTRAP_ADMIN_EMAIL
      .trim()
      .toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("This email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(
      process.env.BOOTSTRAP_ADMIN_PASSWORD,
      12
    );

    const admin = await User.create({
      name: process.env.BOOTSTRAP_ADMIN_NAME.trim(),
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("First Admin created successfully!");
    console.log("Admin Email:", admin.email);

  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createFirstAdmin();
    