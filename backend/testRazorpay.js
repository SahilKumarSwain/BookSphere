require("dotenv").config();

const razorpay = require("./config/razorpay");

async function testRazorpay() {
  try {
    const order = await razorpay.orders.create({
      amount: 1500,
      currency: "INR",
      receipt: "booksphere_test_001"
    });

    console.log("RAZORPAY CONNECTION SUCCESS!");
    console.log("Order ID:", order.id);
    console.log("Amount:", order.amount);

  } catch (error) {
    console.log("RAZORPAY CONNECTION FAILED!");
    console.log("Error:", error.error || error.message);
  }
}

testRazorpay();