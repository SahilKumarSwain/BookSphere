
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    fine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fine",
      default: null
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "stripe", "cash"],
      required: true
    },
    transactionType: {
      type: String,
      enum: ["fine", "book_purchase", "lost_book"],
      default: "fine"
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending"
    },
    gatewayOrderId: {
      type: String,
      default: ""
    },
    gatewayPaymentId: {
      type: String,
      default: ""
    },
    receiptNumber: {
      type: String,
      unique: true,
      sparse: true
    },
    paidAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
