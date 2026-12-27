
const express = require("express");

const {
  createAcquisitionRequest,
  getMyAcquisitionRequests,
  getAllAcquisitionRequests,
  reviewAcquisitionRequest
} = require("../controllers/bookAcquisitionController");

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
  createAcquisitionRequest
);

router.get(
  "/my-requests",
  protect,
  authorizeRoles("student"),
  getMyAcquisitionRequests
);

// Admin and librarian routes
router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getAllAcquisitionRequests
);

router.put(
  "/:id/review",
  protect,
  authorizeRoles("admin", "librarian"),
  reviewAcquisitionRequest
);

module.exports = router;
