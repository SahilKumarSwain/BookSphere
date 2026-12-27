
const express = require("express");

const {
  searchBooks
} = require("../controllers/openLibraryController");

const {
  protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Search books from Open Library
router.get("/search", protect, searchBooks);

module.exports = router;
