
const Fine = require("../models/Fine");
const Borrow = require("../models/Borrow");
const Student = require("../models/Student");

// Get all fines - Admin and Librarian
const getFines = async (req, res) => {
  try {
    const fines = await Fine.find()
      .populate("student")
      .populate("book")
      .populate("borrow")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: fines.length,
      fines
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get fines for the logged-in student only
const getMyFines = async (req, res) => {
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

    const fines = await Fine.find({
      student: student._id
    })
      .populate("book", "title authors accessionNumber")
      .populate("borrow", "issueDate dueDate returnDate status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: fines.length,
      fines
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create a fine - Admin and Librarian
const createFine = async (req, res) => {
  try {
    const { borrowId } = req.body;

    if (!borrowId) {
      return res.status(400).json({
        success: false,
        message: "Borrow ID is required."
      });
    }

    const borrow = await Borrow.findById(borrowId)
      .populate("student")
      .populate("book");

    if (!borrow) {
      return res.status(404).json({
        success: false,
        message: "Borrow record not found."
      });
    }

    if (borrow.status !== "returned") {
      return res.status(400).json({
        success: false,
        message: "Fine can only be created after the book is returned."
      });
    }

    if (await Fine.findOne({ borrow: borrowId })) {
      return res.status(409).json({
        success: false,
        message: "Fine already exists for this borrow record."
      });
    }

    const dueDate = new Date(borrow.dueDate);
    const returnDate = new Date(borrow.returnDate);

    const overdueDays = Math.max(
      0,
      Math.floor(
        (
          Date.UTC(
            returnDate.getFullYear(),
            returnDate.getMonth(),
            returnDate.getDate()
          ) -
          Date.UTC(
            dueDate.getFullYear(),
            dueDate.getMonth(),
            dueDate.getDate()
          )
        ) / 86400000
      )
    );

    const totalFine = overdueDays * 5;

    const fine = await Fine.create({
      borrow: borrow._id,
      student: borrow.student._id,
      book: borrow.book._id,
      overdueDays,
      finePerDay: 5,
      totalFine,
      paidAmount: 0,
      balance: totalFine,
      status: totalFine === 0 ? "paid" : "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Fine record created successfully.",
      fine
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Pay a fine - Admin and Librarian
const payFine = async (req, res) => {
  try {
    const { amount } = req.body;
    const { id } = req.params;

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount."
      });
    }

    const fine = await Fine.findById(id);

    if (!fine) {
      return res.status(404).json({
        success: false,
        message: "Fine record not found."
      });
    }

    if (fine.balance <= 0) {
      return res.status(400).json({
        success: false,
        message: "This fine is already fully paid."
      });
    }

    if (amount > fine.balance) {
      return res.status(400).json({
        success: false,
        message: "Payment cannot exceed the outstanding balance."
      });
    }

    fine.paidAmount += amount;
    fine.balance = Math.max(
      0,
      fine.totalFine - fine.paidAmount
    );

    fine.status =
      fine.balance === 0 ? "paid" : "partially_paid";

    await fine.save();

    return res.status(200).json({
      success: true,
      message: "Fine payment recorded successfully.",
      fine
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getFines,
  getMyFines,
  createFine,
  payFine
};
