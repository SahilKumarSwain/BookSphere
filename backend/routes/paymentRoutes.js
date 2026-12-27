
const express = require("express");

const {
  createRazorpayOrder,
  verifyRazorpayPayment
} = require("../controllers/paymentController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Create Razorpay order
router.post(
  "/razorpay/order",
  protect,
  authorizeRoles("admin", "librarian", "student"),
  createRazorpayOrder
);

// Verify Razorpay payment
router.post(
  "/razorpay/verify",
  protect,
  authorizeRoles("admin", "librarian", "student"),
  verifyRazorpayPayment
);

module.exports = router;
