
const {
  searchOpenLibrary
} = require("../services/openLibraryService");

// Search books from Open Library
const searchBooks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a book title, author, or ISBN."
      });
    }

    const books = await searchOpenLibrary(q.trim());

    res.json({
      success: true,
      count: books.length,
      books
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: error.message || "Open Library search failed."
    });
  }
};

module.exports = {
  searchBooks
};
