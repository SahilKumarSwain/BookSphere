
const crypto = require("crypto");
const razorpay = require("../config/razorpay");
const Fine = require("../models/Fine");
const Student = require("../models/Student");
const Transaction = require("../models/Transaction");

// ==========================================
// CREATE RAZORPAY ORDER
// ==========================================
const createRazorpayOrder = async (req, res) => {
  try {
    // Razorpay is optional. Online payments are disabled
    // when credentials are not configured.
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Online payments are currently unavailable."
      });
    }

    const { fineId } = req.body;

    if (!fineId) {
      return res.status(400).json({
        success: false,
        message: "Fine ID is required."
      });
    }

    const fine = await Fine.findById(fineId);

    if (!fine) {
      return res.status(404).json({
        success: false,
        message: "Fine record not found."
      });
    }

    // Students can pay only their own fines.
    if (req.user.role === "student") {
      const student = await Student.findOne({
        user: req.user.id,
        isActive: true
      });

      if (
        !student ||
        student._id.toString() !== fine.student.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot pay another student's fine."
        });
      }
    }

    if (fine.balance <= 0) {
      return res.status(400).json({
        success: false,
        message: "No outstanding fine balance."
      });
    }

    const amountInPaise = Math.round(fine.balance * 100);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `BS-${Date.now()}`,
      notes: {
        fineId: fine._id.toString()
      }
    });

    const transaction = await Transaction.create({
      student: fine.student,
      fine: fine._id,
      amount: fine.balance,
      paymentMethod: "razorpay",
      transactionType: "fine",
      status: "pending",
      gatewayOrderId: order.id
    });

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully.",
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      },
      transaction
    });

  } catch (error) {
    console.error("CREATE RAZORPAY ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create payment order."
    });
  }
};

// ==========================================
// VERIFY RAZORPAY PAYMENT
// ==========================================
const verifyRazorpayPayment = async (req, res) => {
  try {
    // Razorpay is optional. Online payments are disabled
    // when credentials are not configured.
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Online payments are currently unavailable."
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are required."
      });
    }

    // Verify payment signature.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature."
      });
    }

    const transaction = await Transaction.findOne({
      gatewayOrderId: razorpay_order_id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Payment transaction not found."
      });
    }

    // Prevent duplicate payment processing.
    if (transaction.status === "completed") {
      if (transaction.gatewayPaymentId === razorpay_payment_id) {
        return res.status(200).json({
          success: true,
          message: "Payment was already verified.",
          transaction
        });
      }

      return res.status(409).json({
        success: false,
        message: "Transaction has already been completed."
      });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transaction is not pending."
      });
    }

    // Students can verify only their own payments.
    if (req.user.role === "student") {
      const student = await Student.findOne({
        user: req.user.id,
        isActive: true
      });

      if (
        !student ||
        student._id.toString() !== transaction.student.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot verify another student's payment."
        });
      }
    }

    // Confirm payment with Razorpay.
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(transaction.amount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or payment details do not match."
      });
    }

    const fine = await Fine.findById(transaction.fine);

    if (!fine) {
      return res.status(404).json({
        success: false,
        message: "Fine record not found."
      });
    }

    if (fine.balance < transaction.amount) {
      return res.status(409).json({
        success: false,
        message: "Fine balance has changed. Payment needs reconciliation."
      });
    }

    // Update fine payment details.
    fine.paidAmount += transaction.amount;

    fine.balance = Math.max(
      0,
      fine.totalFine - fine.paidAmount
    );

    fine.status =
      fine.balance === 0 ? "paid" : "partially_paid";

    await fine.save();

    // Update transaction details.
    transaction.status = "completed";
    transaction.gatewayPaymentId = razorpay_payment_id;
    transaction.paidAt = new Date();

    await transaction.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      transaction,
      fine
    });

  } catch (error) {
    console.error("RAZORPAY PAYMENT VERIFICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed."
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment
};
