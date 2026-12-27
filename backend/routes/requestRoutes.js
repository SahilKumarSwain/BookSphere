
const express = require("express");

const {
  createRequest,
  getMyRequests,
  getAllRequests,
  reviewRequest
} = require("../controllers/requestController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Student routes
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  createRequest
);

router.get(
  "/my-requests",
  protect,
  authorizeRoles("student"),
  getMyRequests
);

// Admin and Librarian routes
router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getAllRequests
);

router.put(
  "/:id/review",
  protect,
  authorizeRoles("admin", "librarian"),
  reviewRequest
);

module.exports = router;
