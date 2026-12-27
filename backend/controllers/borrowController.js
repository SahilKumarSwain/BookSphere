
const Borrow = require("../models/Borrow");
const Book = require("../models/Book");
const Student = require("../models/Student");
const Request = require("../models/Request");

// Issue a book
const issueBook = async (req, res) => {
  let reservedBookStatus = null;

  try {
    const { bookId, studentId, dueDate } = req.body;

    if (!bookId || !studentId || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Book ID, Student ID and due date are required."
      });
    }

    const due = new Date(dueDate);

    if (Number.isNaN(due.getTime()) || due <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid future due date."
      });
    }

    const student = await Student.findById(studentId);

    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active student not found."
      });
    }

    const currentBook = await Book.findById(bookId);

    if (!currentBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found."
      });
    }

    reservedBookStatus = currentBook.status;

    // A reserved book can only be issued to the student
    // whose request was approved.
    if (currentBook.status === "reserved") {
      const approvedRequest = await Request.findOne({
        book: bookId,
        student: studentId,
        status: "approved"
      });

      if (!approvedRequest) {
        return res.status(403).json({
          success: false,
          message: "This book is reserved for another student."
        });
      }
    } else if (currentBook.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "Book is not available for issuing."
      });
    }

    // Update only if the book still has its previous status.
    const book = await Book.findOneAndUpdate(
      {
        _id: bookId,
        status: reservedBookStatus
      },
      {
        $set: { status: "issued" }
      },
      { new: true }
    );

    if (!book) {
      return res.status(409).json({
        success: false,
        message: "Book availability changed. Please refresh and try again."
      });
    }

    try {
      const borrow = await Borrow.create({
        book: book._id,
        student: student._id,
        issuedBy: req.user.id,
        dueDate: due,
        status: "issued"
      });

      return res.status(201).json({
        success: true,
        message: "Book issued successfully.",
        borrow
      });
    } catch (error) {
      await Book.updateOne(
        { _id: book._id, status: "issued" },
        { $set: { status: reservedBookStatus } }
      );

      throw error;
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Return a book
const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        success: false,
        message: "Borrow record not found."
      });
    }

    if (borrow.status !== "issued") {
      return res.status(400).json({
        success: false,
        message: "This book has already been returned or marked lost."
      });
    }

    const now = new Date();
    const due = new Date(borrow.dueDate);

    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const dueStart = new Date(
      due.getFullYear(),
      due.getMonth(),
      due.getDate()
    );

    const overdueDays = Math.max(
      0,
      Math.ceil(
        (todayStart - dueStart) / (1000 * 60 * 60 * 24)
      )
    );

    const fineAmount = overdueDays * 5;

    const book = await Book.findOneAndUpdate(
      { _id: borrow.book, status: "issued" },
      { $set: { status: "available" } },
      { new: true }
    );

    if (!book) {
      return res.status(409).json({
        success: false,
        message: "Book inventory status could not be updated."
      });
    }

    borrow.returnDate = now;
    borrow.status = "returned";
    borrow.fineAmount = fineAmount;

    try {
      await borrow.save();
    } catch (error) {
      await Book.updateOne(
        { _id: book._id, status: "available" },
        { $set: { status: "issued" } }
      );

      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "Book returned successfully.",
      overdueDays,
      fineAmount,
      borrow
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all borrowing records (Admin and Librarian)
const getBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find()
      .populate("book", "title accessionNumber status")
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email"
        }
      })
      .populate("issuedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: borrows.length,
      borrows
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get borrowing records for the logged-in student only
const getMyBorrows = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found. Please contact the librarian."
      });
    }

    const borrows = await Borrow.find({
      student: student._id
    })
      .populate(
        "book",
        "title authors accessionNumber status coverId"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: borrows.length,
      borrows
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Extend the due date of an issued book
const extendDueDate = async (req, res) => {
  try {
    const { newDueDate } = req.body;

    if (!newDueDate) {
      return res.status(400).json({
        success: false,
        message: "New due date is required."
      });
    }

    const due = new Date(newDueDate);

    if (Number.isNaN(due.getTime()) || due <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid future due date."
      });
    }

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        success: false,
        message: "Borrow record not found."
      });
    }

    if (borrow.status !== "issued") {
      return res.status(400).json({
        success: false,
        message: "Only currently issued books can be extended."
      });
    }

    if (due <= new Date(borrow.dueDate)) {
      return res.status(400).json({
        success: false,
        message: "New due date must be later than the current due date."
      });
    }

    borrow.dueDate = due;
    await borrow.save();

    return res.status(200).json({
      success: true,
      message: "Due date extended successfully.",
      borrow
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  issueBook,
  returnBook,
  getBorrows,
  getMyBorrows,
  extendDueDate
};