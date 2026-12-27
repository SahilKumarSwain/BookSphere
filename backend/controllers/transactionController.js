
const Transaction = require("../models/Transaction");

const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("student")
      .populate("fine")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const createTransaction = async (req, res) => {
  try {
    const {
      studentId,
      fineId,
      amount,
      paymentMethod,
      transactionType
    } = req.body;

    if (!studentId || !amount || amount <= 0 || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Student, valid amount, and payment method are required."
      });
    }

    const transaction = await Transaction.create({
      student: studentId,
      fine: fineId || null,
      amount,
      paymentMethod,
      transactionType: transactionType || "fine",
      status: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Payment transaction created successfully.",
      transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getTransactions,
  createTransaction
};
