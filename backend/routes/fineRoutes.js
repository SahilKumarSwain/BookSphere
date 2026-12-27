
const express = require("express");

const {
  getFines,
  getMyFines,
  createFine,
  payFine
} = require("../controllers/fineController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Get all fines - Admin and Librarian
router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getFines
);

// Get logged-in student's own fines
router.get(
  "/my-fines",
  protect,
  authorizeRoles("student"),
  getMyFines
);

// Create fine - Admin and Librarian
router.post(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  createFine
);

// Pay fine - Admin and Librarian
router.post(
  "/:id/pay",
  protect,
  authorizeRoles("admin", "librarian"),
  payFine
);

module.exports = router;
