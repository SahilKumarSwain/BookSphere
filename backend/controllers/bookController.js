
const Book = require("../models/Book");

// ==========================================
// ADD A NEW PHYSICAL BOOK
// ==========================================
const addBook = async (req, res) => {
  try {
    const {
      title,
      authors,
      isbn,
      accessionNumber,
      category,
      shelf,
      rack,
      replacementPrice,
      publisher,
      publishedYear,
      description,
      language,
      pages,
      openLibraryWorkId,
      openLibraryEditionId,
      coverId
    } = req.body;

    if (!title || !accessionNumber) {
      return res.status(400).json({
        success: false,
        message: "Title and accession number are required."
      });
    }

    const existingBook = await Book.findOne({
      accessionNumber: accessionNumber.trim()
    });

    if (existingBook) {
      return res.status(409).json({
        success: false,
        message: "This accession number already exists."
      });
    }

    const book = await Book.create({
      title,
      authors,
      isbn,
      accessionNumber,
      category,
      shelf,
      rack,
      replacementPrice,
      publisher,
      publishedYear,
      description,
      language,
      pages,
      openLibraryWorkId,
      openLibraryEditionId,
      coverId,
      addedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully.",
      book
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add book."
    });
  }
};


// ==========================================
// GET ALL BOOKS
// ==========================================
const getBooks = async (req, res) => {
  try {
    const books = await Book.find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: books.length,
      books
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch books."
    });
  }
};


// ==========================================
// GET BOOK BY ID
// ==========================================
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found."
      });
    }

    res.json({
      success: true,
      book
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch book."
    });
  }
};


// ==========================================
// UPDATE BOOK
// ==========================================
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found."
      });
    }

    const allowedFields = [
      "title",
      "authors",
      "isbn",
      "publisher",
      "publishedYear",
      "category",
      "description",
      "language",
      "pages",
      "shelf",
      "rack",
      "replacementPrice",
      "status",
      "coverId",
      "openLibraryWorkId",
      "openLibraryEditionId"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        book[field] = req.body[field];
      }
    });

    await book.save();

    res.json({
      success: true,
      message: "Book updated successfully.",
      book
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update book."
    });
  }
};


// ==========================================
// DELETE BOOK
// ==========================================
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found."
      });
    }

    if (["issued", "reserved"].includes(book.status)) {
      return res.status(400).json({
        success: false,
        message: "Issued or reserved books cannot be deleted."
      });
    }

    await book.deleteOne();

    res.json({
      success: true,
      message: "Book deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete book."
    });
  }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================
module.exports = {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook
};
