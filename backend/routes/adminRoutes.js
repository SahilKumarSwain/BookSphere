
const express = require("express");

const {
  createStaffUser
} = require("../controllers/adminController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Only admins can create admin or librarian accounts
router.post(
  "/create-staff",
  protect,
  authorizeRoles("admin"),
  createStaffUser
);

module.exports = router;

