
const express = require("express");

const {
  addStudent,
  getStudents,
  getStudentById,
  getMyProfile,
  uploadMyProfilePicture,
  updateStudent
} = require("../controllers/studentController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Get logged-in student's own profile
router.get(
  "/my-profile",
  protect,
  authorizeRoles("student"),
  getMyProfile
);

// Upload logged-in student's profile picture
router.put(
  "/my-profile/picture",
  protect,
  authorizeRoles("student"),
  upload.single("profilePicture"),
  uploadMyProfilePicture
);

// Admin and Librarian routes
router.post(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  addStudent
);

router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getStudents
);

router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "librarian"),
  getStudentById
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "librarian"),
  updateStudent
);

module.exports = router;
