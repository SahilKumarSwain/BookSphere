
const express = require("express");

const {
  issueBook,
  returnBook,
  getBorrows,
  getMyBorrows,
  extendDueDate
} = require("../controllers/borrowController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Issue a book - Admin and Librarian
router.post(
  "/issue",
  protect,
  authorizeRoles("admin", "librarian"),
  issueBook
);

// Return a book - Admin and Librarian
router.put(
  "/return/:id",
  protect,
  authorizeRoles("admin", "librarian"),
  returnBook
);

// Extend due date - Admin and Librarian
router.put(
  "/extend/:id",
  protect,
  authorizeRoles("admin", "librarian"),
  extendDueDate
);

// Get all borrowing records - Admin and Librarian
router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getBorrows
);

// Get logged-in student's own borrowing records
router.get(
  "/my-books",
  protect,
  authorizeRoles("student"),
  getMyBorrows
);

module.exports = router;
