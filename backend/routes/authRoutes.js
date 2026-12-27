
const express = require("express");

const {
  registerUser,
  loginUser,
  changePassword,
  forgotPassword,
  resetPassword
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Existing routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.put("/change-password", protect, changePassword);

// Forgot Password routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router;
