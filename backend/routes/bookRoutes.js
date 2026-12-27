
const express = require("express");

const {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook
} = require("../controllers/bookController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// View all books - logged-in users
router.get("/", protect, getBooks);

// View one book - logged-in users
router.get("/:id", protect, getBookById);

// Add book - Admin and Librarian
router.post(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  addBook
);

// Update book - Admin and Librarian
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "librarian"),
  updateBook
);

// Delete book - Admin only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteBook
);

module.exports = router;
